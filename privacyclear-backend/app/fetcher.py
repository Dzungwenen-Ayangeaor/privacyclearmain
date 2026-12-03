"""Safely fetch a privacy-policy page and extract readable text (with SSRF protection)."""
import ipaddress
import socket
from urllib.parse import urlparse

import httpx
from bs4 import BeautifulSoup

MAX_BYTES = 3_000_000


class FetchError(Exception):
    pass


def _check_public_host(host: str) -> None:
    try:
        infos = socket.getaddrinfo(host, None)
    except socket.gaierror as e:
        raise FetchError(f"Could not resolve host: {host}") from e
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if (ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved
                or ip.is_multicast or ip.is_unspecified):
            raise FetchError("URL points to a non-public address.")


def normalize_url(url: str) -> str:
    url = url.strip()
    if "://" not in url:
        url = "https://" + url
    p = urlparse(url)
    if p.scheme not in ("http", "https") or not p.hostname:
        raise FetchError("Only http(s) URLs are supported.")
    return url


def html_to_text(html: str) -> str:
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "noscript", "nav", "footer", "header", "svg", "form"]):
        tag.decompose()
    main = soup.find("main") or soup.find("article") or soup.body or soup
    text = main.get_text("\n", strip=True)
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    return "\n".join(lines)


def fetch_policy_text(url: str) -> tuple[str, str]:
    """Returns (final_url, text). Follows up to 4 redirects, re-checking each hop."""
    current = normalize_url(url)
    headers = {"User-Agent": "PrivacyClearBot/1.0 (+policy transparency)"}
    with httpx.Client(timeout=12, follow_redirects=False, headers=headers) as client:
        for _ in range(5):
            _check_public_host(urlparse(current).hostname)
            try:
                resp = client.get(current)
            except httpx.HTTPError as e:
                raise FetchError(f"Could not fetch URL: {e.__class__.__name__}") from e
            if resp.is_redirect and resp.headers.get("location"):
                current = normalize_url(str(httpx.URL(current).join(resp.headers["location"])))
                continue
            if resp.status_code >= 400:
                raise FetchError(f"Site returned HTTP {resp.status_code}.")
            if len(resp.content) > MAX_BYTES:
                raise FetchError("Page is too large.")
            ctype = resp.headers.get("content-type", "")
            if "html" not in ctype and "text" not in ctype:
                raise FetchError("URL did not return a web page.")
            text = html_to_text(resp.text)
            if len(text) < 200:
                raise FetchError("Not enough readable text found (page may require JavaScript).")
            return current, text
    raise FetchError("Too many redirects.")
