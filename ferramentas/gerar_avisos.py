"""Gera os avisos sonoros do Hospital Cassiopeia, que é fictício.

Técnica: síntese de voz local, com o modelo aberto "faber" (Piper, português do Brasil,
treinado com dados em licença CC0). Cada aviso recebe um sinal de duas notas antes da fala,
um leve eco de corredor e o mesmo volume percebido (-18 LUFS). Os picos do desenho do som
são medidos no arquivo final, então a figura e o áudio nunca divergem.

Uso, na raiz do projeto: python3 ferramentas/gerar_avisos.py <pasta do modelo>
Precisa de ffmpeg e de: pip install "sherpa-onnx<2" numpy
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import sherpa_onnx

SAIDA = Path("sons")
DADOS = Path("dados/avisos.json")
TRECHOS = 64
# A voz lê melhor o nome com acento; na tela vale a grafia comum.
PRONUNCIA = {"Cassiopeia": "Cassiopéia"}

AVISOS = [
    ("boas-vindas", "Boas-vindas", "Olá! Você está no Hospital Cassiopeia. Se precisar de orientação, procure a recepção. Elogios, sugestões e reclamações são bem-vindos na nossa Ouvidoria."),
    ("maos", "Higiene das mãos", "Um lembrete do Hospital Cassiopeia. Lavar bem as mãos protege quem você ama. Use o álcool em gel ao entrar e ao sair do quarto."),
    ("silencio", "Silêncio, por favor", "Um pedido do Hospital Cassiopeia. Descansar também faz parte do cuidado. Converse em voz baixa nos corredores e deixe o celular no silencioso."),
    ("pulseira", "Pulseira de identificação", "Atenção, pacientes do Hospital Cassiopeia. A pulseira de identificação deve ficar no braço do paciente durante toda a internação. Se ela cair ou rasgar, avise a enfermagem."),
    ("visita", "Horário de visita", "Atenção, visitantes do Hospital Cassiopeia. O horário de visita está terminando. Agradecemos a sua presença. Ela faz bem a quem está aqui."),
    ("elevador", "Prioridade no elevador", "Um pedido do Hospital Cassiopeia. No elevador, macas e cadeiras de rodas têm prioridade. Se puder, espere o próximo."),
    ("sangue", "Doação de sangue", "Um recado do Hospital Cassiopeia. A doação de sangue é um gesto simples, que ajuda muita gente. Procure o hemocentro da sua cidade e saiba como doar."),
]


def criar_voz(pasta: Path) -> sherpa_onnx.OfflineTts:
    vits = sherpa_onnx.OfflineTtsVitsModelConfig(
        model=str(next(pasta.glob("*.onnx"))),
        tokens=str(pasta / "tokens.txt"),
        data_dir=str(pasta / "espeak-ng-data"),
        length_scale=1.08,
    )
    modelo = sherpa_onnx.OfflineTtsModelConfig(vits=vits, num_threads=2)
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=modelo))


def sinal(taxa: int) -> np.ndarray:
    """Duas notas que caem devagar, como o aviso de um saguão."""
    t = np.arange(int(taxa * 1.5)) / taxa
    som = np.zeros_like(t)
    for inicio, nota in ((0, 659.3), (0.42, 523.3)):
        u = np.clip(t - inicio, 0, None)
        som += (t >= inicio) * np.exp(-3.2 * u) * np.minimum(u / 0.008, 1) * (
            np.sin(2 * np.pi * nota * u) + 0.25 * np.sin(4 * np.pi * nota * u)
        )
    return 0.2 * som


def gravar(som: np.ndarray, taxa: int, destino: Path) -> None:
    filtro = "aecho=0.9:0.5:38|61:0.16|0.1,loudnorm=I=-18:TP=-2"
    entrada = ["-f", "f32le", "-ar", str(taxa), "-ac", "1", "-i", "-"]
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *entrada, "-af", filtro, "-ar", "24000", "-b:a", "48k", str(destino)],
        input=som.astype("<f4").tobytes(),
        check=True,
    )


def medir(arquivo: Path) -> tuple[int, list[float]]:
    bruto = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(arquivo), "-f", "s16le", "-ac", "1", "-ar", "8000", "-"],
        capture_output=True,
        check=True,
    ).stdout
    x = np.frombuffer(bruto, "<i2").astype(float)
    rms = np.array([np.sqrt((p**2).mean()) for p in np.array_split(x, TRECHOS)])
    return round(len(x) / 8000), [round(float(v), 2) for v in rms / rms.max()]


def main() -> None:
    voz = criar_voz(Path(sys.argv[1]))
    SAIDA.mkdir(exist_ok=True)
    fichas = []
    for arquivo, nome, texto in AVISOS:
        fala = texto
        for escrita, dita in PRONUNCIA.items():
            fala = fala.replace(escrita, dita)
        audio = voz.generate(fala)
        destino = SAIDA / f"{arquivo}.mp3"
        som = np.concatenate([sinal(audio.sample_rate), np.array(audio.samples), np.zeros(audio.sample_rate // 3)])
        gravar(som, audio.sample_rate, destino)
        segundos, picos = medir(destino)
        fichas.append({"nome": nome, "arquivo": str(destino), "segundos": segundos, "picos": picos, "texto": texto})
    DADOS.write_text(json.dumps(fichas, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
