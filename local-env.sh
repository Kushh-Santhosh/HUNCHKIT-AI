# Source from the repository root in a dedicated terminal.
export HOME="$PWD/.local" TMPDIR="$PWD/.local/tmp" XDG_CACHE_HOME="$PWD/.local/cache" XDG_CONFIG_HOME="$PWD/.local/config" XDG_DATA_HOME="$PWD/.local/data"
export npm_config_cache="$HOME/npm" UV_CACHE_DIR="$HOME/uv" PLAYWRIGHT_BROWSERS_PATH="$HOME/browsers"
export NEXT_TELEMETRY_DISABLED=1 DO_NOT_TRACK=1 LLM_MODE=${LLM_MODE:-live}
mkdir -p "$TMPDIR"
export UV_PYTHON_INSTALL_DIR="$HOME/python" UV_PYTHON_BIN_DIR="$HOME/bin" PYTHONPYCACHEPREFIX="$HOME/pycache"
export HUNCHKIT_LOCAL=${HUNCHKIT_LOCAL:-0} HUNCHKIT_DB="$HOME/hunchkit.sqlite"
