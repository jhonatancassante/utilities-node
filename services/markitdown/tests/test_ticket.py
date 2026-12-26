import base64
import hashlib
import hmac
import json
import time
import uuid

import pytest
from fastapi.testclient import TestClient
from markitdown import MarkItDown

from app.main import Settings, create_app, load_settings, verify_ticket

SECRET = "segredo" + "-de-teste-" + "do-conversor-com-mais-de-" + "32" + "-caracteres"

# Tíquete gerado pelo código do site (lib/server/markitdown-ticket.js) com o
# segredo acima: usuário 1111..., até 2048 bytes, extensão .txt, validade em
# 2100. Garante que Node.js e Python concordam sobre o formato.
TICKET_DO_SITE = (
    "eyJ2IjoxLCJzdWIiOiIxMTExMTEx"
    + "MS0xMTExLTExMTEtMTExMS0xMTEx"
    + "MTExMTExMTEiLCJtYXgiOjIwNDgs"
    + "ImV4dCI6Ii50eHQiLCJleHAiOjQx"
    + "MDI0NDQ4MDAsImp0aSI6IjMyZTk3"
    + "NjY3LWY3YjItNDdhNC1hODYzLTE2"
    + "N2FjMWM2MjM4NyJ9.3t-gjmvZJVf"
    + "JqUY3GzGH7Xy-pRoABrgOsss6bBv"
    + "b7hI"
)


def make_ticket(secret=SECRET, **overrides):
    payload = {
        "v": 1,
        "sub": "usuario",
        "max": 1024,
        "ext": ".txt",
        "exp": int(time.time()) + 600,
        "jti": str(uuid.uuid4()),
    }
    payload.update(overrides)
    encoded = (
        base64.urlsafe_b64encode(json.dumps(payload).encode()).rstrip(b"=").decode()
    )
    signature = (
        base64.urlsafe_b64encode(
            hmac.new(secret.encode(), encoded.encode(), hashlib.sha256).digest()
        )
        .rstrip(b"=")
        .decode()
    )

    return f"{encoded}.{signature}"


def make_client(**overrides):
    values = {
        "max_upload_mb": 1,
        "max_concurrency": 2,
        "allowed_origins": ("http://localhost:3000",),
        "signing_secret": SECRET,
    }
    values.update(overrides)

    return TestClient(create_app(Settings(**values), MarkItDown(enable_plugins=False)))


def post(client, ticket=None, name="a.txt", content=b"ola mundo"):
    headers = {"Authorization": f"Bearer {ticket}"} if ticket else {}

    return client.post(
        "/convert", files={"file": (name, content, "text/plain")}, headers=headers
    )


def test_tiquete_do_site_e_aceito():
    payload = verify_ticket(TICKET_DO_SITE, SECRET)

    assert payload["sub"] == "11111111-1111-1111-1111-111111111111"
    assert payload["max"] == 2048
    assert payload["ext"] == ".txt"


def test_tiquete_com_outro_segredo_e_recusado():
    assert verify_ticket(make_ticket(secret="outro" * 10), SECRET) is None


def test_tiquete_expirado_e_recusado():
    assert verify_ticket(make_ticket(exp=int(time.time()) - 1), SECRET) is None


def test_tiquete_adulterado_e_recusado():
    payload, signature = make_ticket().split(".")
    forged = (
        base64.urlsafe_b64encode(
            json.dumps({"v": 1, "max": 10**9, "ext": ".txt", "exp": 9**10, "jti": "x"}).encode()
        )
        .rstrip(b"=")
        .decode()
    )

    assert verify_ticket(f"{forged}.{signature}", SECRET) is None
    assert verify_ticket(f"{payload}.", SECRET) is None
    assert verify_ticket("lixo", SECRET) is None
    assert verify_ticket(make_ticket(), "") is None


def test_sem_segredo_o_servico_nao_sobe():
    with pytest.raises(RuntimeError):
        make_client(signing_secret="")


def test_configuracao_vazia_exige_segredo_e_tiquete():
    settings = load_settings({})

    assert settings.allow_anonymous is False
    with pytest.raises(RuntimeError):
        create_app(settings, MarkItDown(enable_plugins=False))


def test_segredo_curto_nao_sobe():
    with pytest.raises(RuntimeError):
        make_client(signing_secret="cur" + "to")


def test_modo_anonimo_so_com_opcao_explicita():
    client = make_client(signing_secret="", allow_anonymous=True)

    assert post(client).status_code == 200


def test_envio_sem_tiquete_retorna_401():
    response = post(make_client())

    assert response.status_code == 401
    assert "não autorizado" in response.json()["detail"]


def test_envio_com_tiquete_invalido_retorna_401():
    assert post(make_client(), ticket="lixo").status_code == 401


def test_envio_com_tiquete_valido_converte():
    response = post(make_client(), ticket=make_ticket())

    assert response.status_code == 200
    assert "ola mundo" in response.json()["markdown"]


def test_tiquete_so_vale_para_um_envio():
    client = make_client()
    ticket = make_ticket()

    assert post(client, ticket=ticket).status_code == 200
    assert post(client, ticket=ticket).status_code == 401


def test_extensao_diferente_da_autorizada_retorna_403():
    response = post(make_client(), ticket=make_ticket(ext=".pdf"))

    assert response.status_code == 403


def test_arquivo_maior_que_o_reservado_retorna_413():
    response = post(make_client(), ticket=make_ticket(max=10), content=b"x" * 100)

    assert response.status_code == 413


def test_content_length_gigante_e_recusado_antes_do_corpo():
    client = make_client()
    response = client.post(
        "/convert",
        content=b"x",
        headers={
            "Authorization": f"Bearer {make_ticket()}",
            "Content-Type": "multipart/form-data; boundary=x",
            "Content-Length": str(500 * 1024 * 1024),
        },
    )

    assert response.status_code == 413


def test_health_continua_publico():
    assert make_client().get("/health").status_code == 200


def test_erro_de_autorizacao_inclui_cabecalhos_cors():
    response = make_client().post(
        "/convert",
        files={"file": ("a.txt", b"x", "text/plain")},
        headers={"Origin": "http://localhost:3000"},
    )

    assert response.status_code == 401
    assert response.headers["access-control-allow-origin"] == "http://localhost:3000"


def test_servico_ocupado_nao_gasta_o_tiquete(monkeypatch):
    class Slots:
        free = False

        def acquire(self, blocking):
            return self.free

        def release(self):
            pass

    slots = Slots()
    monkeypatch.setattr("app.main.threading.BoundedSemaphore", lambda _: slots)
    client = make_client()
    ticket = make_ticket()

    assert post(client, ticket).status_code == 503

    slots.free = True
    assert post(client, ticket).status_code == 200
    assert post(client, ticket).status_code == 401
