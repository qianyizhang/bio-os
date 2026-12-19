"""Two bounded illustrations. Routes and film time never drive these models."""

from itertools import product

from bio_os.atlas import TranslationExample, TransportSample


def oxygen_samples() -> list[TransportSample]:
    """Forward flow only. Saturation is arterial. Omit dissolved O₂ and compensation.

    1.34 mL O₂ per gram of hemoglobin at full occupancy (c_delivery).
    Volume, rate, fraction, concentration and saturation are independent
    teaching choices. No input is inferred from an image or patient result.
    """
    samples = []
    for filling, fraction, rate, hb, saturation in product(
        (100, 150),
        (50, 60),
        (60, 90),
        (10, 15),
        (90, 100),
    ):
        stroke = filling * fraction / 100
        flow = stroke * rate / 1000
        bound = 1.34 * hb * 10 * saturation / 100
        samples.append(
            TransportSample(
                id=f"flow_{filling}_{fraction}_{rate}_{hb}_{saturation}",
                filling_ml=filling,
                ejected_percent=fraction,
                beats_per_min=rate,
                hemoglobin_g_dl=hb,
                saturation_percent=saturation,
                stroke_ml=stroke,
                flow_l_min=flow,
                bound_ml_l=round(bound, 2),
                delivery_ml_min=round(flow * bound, 2),
            )
        )
    return samples


def translation_examples() -> list[TranslationExample]:
    """The standard code for just the teaching fragment AUG GCU UAU GGU UAA.

    One in-frame site, one substitution at a time. No organism, splicing,
    folding, recoding, termination efficiency or functional effect is modeled.
    """
    reference = "UAU"
    meanings = {
        "UAU": "Tyr",
        "AAU": "Asn",
        "CAU": "His",
        "GAU": "Asp",
        "UCU": "Ser",
        "UGU": "Cys",
        "UUU": "Phe",
        "UAC": "Tyr",
        "UAA": "Stop",
        "UAG": "Stop",
    }
    examples = []
    for codon, meaning in meanings.items():
        changed = next((n for n, (a, b) in enumerate(zip(reference, codon), 1) if a != b), 0)
        chain = ["Met", "Ala"]
        if meaning != "Stop":
            chain.extend((meaning, "Gly"))
        examples.append(
            TranslationExample(
                codon=codon,
                meaning=meaning,
                chain=chain,
                changed_base=changed,
                stop_index=len(chain),
                outcome="reference"
                if not changed
                else (
                    "early_stop"
                    if meaning == "Stop"
                    else "same"
                    if meaning == meanings[reference]
                    else "substitution"
                ),
            )
        )
    return examples
