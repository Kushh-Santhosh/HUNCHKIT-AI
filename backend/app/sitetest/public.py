"""Bounded public HTTPS reads. Pin each TLS connection to a checked address."""

import http.client
import ipaddress
import re
import socket
import ssl
import time
from typing import Any
from urllib.parse import unquote, urljoin, urlsplit
from urllib.robotparser import RobotFileParser

import certifi
from bs4 import BeautifulSoup
from fastapi import HTTPException

AGENT = "HunchKitSiteTest"


def safe(url: str, host: str = "") -> str:
    try:
        u = urlsplit(url)
        name = u.hostname or ""
        if (
            u.scheme != "https"
            or not name
            or (host and name != host)
            or name == "localhost"
            or name.endswith(".local")
            or name[0].isdigit()
            and name.replace(".", "").isdigit()
            or u.port not in (None, 443)
            or u.username is not None
            or u.query
            or u.fragment
            or not re.fullmatch(r"[a-z0-9.-]+", name)
            or any(ord(c) < 33 or c == chr(92) for c in url)
        ):
            raise ValueError
        path = unquote(u.path).lower()
        if re.search(
            "login|log-in|log_in|sign.?in|sign.?up|register|password|auth|account|settings|checkout|payment|pay/|logout|unsubscribe|delete|transfer|purchase|buy|cart|/api/|token|verify|admin|reset|invite|callback|confirm|%",
            path,
        ):
            raise ValueError
        return name
    except ValueError:
        raise HTTPException(
            422,
            "Use a public HTTPS page without login, actions, credentials or query parameters.",
        ) from None


def addresses(name: str) -> list[str]:
    ips = [
        str(entry[4][0])
        for entry in socket.getaddrinfo(name, 443, type=socket.SOCK_STREAM)
    ]
    for ip in ips:
        addr = ipaddress.ip_address(ip)
        if (
            not addr.is_global
            or addr.is_multicast
            or addr.is_reserved
            or (
                isinstance(addr, ipaddress.IPv6Address)
                and (
                    addr.ipv4_mapped
                    or addr.sixtofour
                    or addr.teredo
                    or addr in ipaddress.ip_network("64:ff9b::/96")
                )
            )
        ):
            raise HTTPException(422, "Only public network addresses are permitted.")
    return ips


class Reader:
    def __init__(self, url: str):
        self.host = safe(url)
        self.origin = "https://" + self.host
        self.rules = RobotFileParser()
        self.last = 0.0
        self.deadline = time.monotonic() + 35
        self.requests = 0

    def get(self, url: str, robots: bool = False) -> tuple[int, str, str, str]:
        for _ in range(4):
            name = safe(url, self.host)
            if not robots and not self.rules.can_fetch(AGENT, url):
                raise HTTPException(403, "Page disallowed by robots.txt.")
            if self.requests >= 14 or time.monotonic() > self.deadline:
                raise HTTPException(408, "Read-only scan limit reached.")
            time.sleep(max(0, self.last + 1 - time.monotonic()))
            ips = addresses(name)
            self.last = time.monotonic()
            self.requests += 1
            context = ssl.create_default_context(cafile=certifi.where())
            conn = http.client.HTTPSConnection(name, timeout=5, context=context)
            try:
                conn.sock = context.wrap_socket(
                    socket.create_connection((ips[0], 443), timeout=5),
                    server_hostname=name,
                )
                conn.request(
                    "GET",
                    urlsplit(url).path or "/",
                    headers={
                        "User-Agent": AGENT + "/1.0",
                        "Accept-Encoding": "identity",
                        "Connection": "close",
                    },
                )
                res = conn.getresponse()
                if res.status in (301, 302, 303, 307, 308):
                    url = urljoin(url, res.getheader("Location") or "")
                    safe(url, self.host)
                    if robots and urlsplit(url).path != "/robots.txt":
                        raise HTTPException(403, "Unexpected robots redirect.")
                    continue
                data = res.read(1500001)
                if len(data) > 1500000:
                    raise HTTPException(413, "Page exceeds the read-only size cap.")
                return (
                    res.status,
                    url,
                    res.headers.get_content_type(),
                    data.decode("utf8", "replace"),
                )
            finally:
                conn.close()
        raise HTTPException(422, "Redirect limit reached.")

    def start(self) -> None:
        code, _, kind, body = self.get(self.origin + "/robots.txt", True)
        if code not in (200, 404, 410):
            raise HTTPException(403, f"Cannot verify robots.txt (HTTP {code}).")
        if code == 200 and kind == "text/html":
            raise HTTPException(403, "Unexpected HTML for robots.txt.")
        self.rules.parse(body.splitlines() if code == 200 else [])


def collect(url: str) -> list[dict[str, Any]]:
    """Fetch a small set of public documents. Only inert copies reach Chromium."""
    r = Reader(url)
    r.start()
    queue = [url]
    pages: list[dict[str, Any]] = []
    css: dict[str, str] = {}
    while queue and len(pages) < 3 and r.requests < 12:
        link = queue.pop(0)
        started = time.monotonic()
        status, final, kind, html = r.get(link)
        if status != 200 or kind != "text/html":
            if not pages:
                raise HTTPException(
                    422, f"Expected public HTML, received HTTP {status}."
                )
            pages.append(
                {"url": link, "status": status, "html": "", "load": 0, "labels": []}
            )
            continue
        load = round((time.monotonic() - started) * 1000)
        soup = BeautifulSoup(html, "html.parser")
        for tag in soup.select(
            "script,iframe,frame,object,embed,base,form,input,textarea,select,video,audio,template,svg,meta[http-equiv]"
        ):
            tag.decompose()
        for tag in soup.select('link[rel~="stylesheet"][href]'):
            style = urljoin(final, str(tag["href"]))
            try:
                safe(style, r.host)
            except HTTPException:
                continue
            if style not in css and len(css) < 3:
                code, _, mime, text = r.get(style)
                if code == 200 and mime == "text/css":
                    css[style] = text
            if style in css:
                t = soup.new_tag("style")
                t.string = css[style]
                tag.replace_with(t)
        for tag in soup.select("link"):
            tag.decompose()
        labels = []
        links: dict[str, str] = {}
        for tag in soup.select("a[href]"):
            path = urljoin(final, str(tag["href"])).split("#")[0]
            try:
                safe(path, r.host)
            except HTTPException:
                continue
            if not r.rules.can_fetch(AGENT, path):
                continue
            label = tag.get_text(" ", strip=True)[:70] or str(tag.get("title", ""))[:70]
            if label:
                links[path] = label
            labels.append(label)
            if (
                path.rstrip("/") != url.rstrip("/")
                and path not in queue
                and not any(x["url"] == path for x in pages)
                and path != final
                and re.fullmatch(
                    r"/[a-zA-Z0-9/_-]{1,180}(?:\.html?)?", urlsplit(path).path
                )
            ):
                queue.append(path)
        for tag in soup.find_all(True):
            for attr in list(tag.attrs):
                if attr.startswith("on") or attr in (
                    "src",
                    "srcset",
                    "action",
                    "formaction",
                    "ping",
                    "autofocus",
                    "contenteditable",
                ):
                    del tag.attrs[attr]
        pages.append(
            {
                "url": final,
                "html": str(soup),
                "load": load,
                "status": status,
                "labels": labels[:30],
                "links": links,
                "text": soup.get_text(" ", strip=True)[:1700],
            }
        )
    return pages
