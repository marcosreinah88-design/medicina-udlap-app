#!/usr/bin/env python3
"""Verificación médica de Farmacología básica (3º) y Farmacología II (4º), 23 dic 2026.

Uso: python3 tools-verificacion/patch_farmaco.py
Idempotente: si el texto nuevo ya está no hace nada; si no encuentra ni el viejo ni el nuevo, falla.
En Farmacología II lo nuevo va en el campo `act` de cada fármaco («Actualizado †»), sin cambiar nombres:
el avance de las flashcards usa el nombre como llave. Fuentes: docs/verificacion-medica.md
"""
import json
import os
import re

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
js = lambda x: json.dumps(x, ensure_ascii=False)


TAG = re.compile(r'</?(?:b|strong|em|i|u|span|sub|sup|mark)(?: [^<>]*)?>')


def cambiar(s, viejo, nuevo, donde=''):
    """Cambia `viejo` por `nuevo` sin fijarse en las negritas intermedias del original."""
    if nuevo in s:
        return s
    plano, pos, i = [], [], 0
    for m in TAG.finditer(s):
        plano.append(s[i:m.start()]); pos.extend(range(i, m.start())); i = m.end()
    plano.append(s[i:]); pos.extend(range(i, len(s)))
    plano = ''.join(plano)
    n = plano.count(viejo)
    if n != 1:
        raise SystemExit('%s: aparece %d veces: %s' % (donde, n, viejo[:90]))
    k = plano.index(viejo)
    ini, fin = pos[k], pos[k + len(viejo) - 1] + 1
    # si se corta una negrita a la mitad, se equilibra
    dentro = s[ini:fin]
    abre = sum(1 if not t.startswith('</') else -1 for t in TAG.findall(dentro))
    if abre:
        cola = re.match(r'(?:</?(?:b|strong|em|i|u)>)+', s[fin:]) if abre > 0 else None
        if cola and abre == 1:
            fin += cola.end()
        elif abre == -1 and re.search(r'<(?:b|strong|em|i|u)>$', s[:ini]):
            ini = s.rindex('<', 0, ini)
        else:
            raise SystemExit('%s: negrita cortada en: %s' % (donde, viejo[:90]))
    return s[:ini] + nuevo + s[fin:]


# ── Farmacología II ─────────────────────────────────────────────────
F2 = os.path.join(RAIZ, 's4', 'apps', 'farmacologia-ii.html')
ACT = {
    'Sulfonamidas': 'Contraindicadas sobre todo al final del embarazo y en el recién nacido: desplazan a la bilirrubina (kernícterus). En déficit de G6PD dan hemólisis.',
    'Trimetoprim-sulfametoxazol (cotrimoxazol)': 'Tratamiento de Pneumocystis: 15–20 mg/kg/día de trimetoprim, en 3 o 4 tomas, por 21 días; con hipoxemia se agrega corticoide. La dosis de 960 mg c/12 h por 10 días de la clase se queda corta. Vigilar potasio (hiperpotasemia) y creatinina.',
    'Ampicilina': 'Se ajusta la dosis en insuficiencia renal; no es contraindicación.',
    'Amoxicilina': 'El asma no la contraindica: la contraindicación es la alergia a penicilina. En insuficiencia renal se ajusta la dosis. Otitis media en niños: dosis alta, 80–90 mg/kg/día.',
    '3ª generación': 'Gonorrea no complicada: la dosis de 125 mg quedó atrás. CDC: 500 mg IM dosis única (1 g si pesa 150 kg o más). OMS 2024: 1 g IM. Si no se descarta Chlamydia, agregar doxiciclina 100 mg c/12 h por 7 días. No usar ceftriaxona en neonatos con hiperbilirrubinemia ni con calcio IV.',
    'Carbapenems (imipenem, meropenem, ertapenem)': 'Bajan el umbral convulsivo, más el imipenem, y reducen mucho los niveles de valproato. Ertapenem no cubre Pseudomonas.',
    'Vancomicina': 'Hoy se llama «reacción a la infusión de vancomicina»: no es alergia, se previene pasándola lento (1 h o más por gramo). En infección grave por S. aureus resistente se dosifica por AUC (400–600), ya no por valle. Para C. difficile se da por vía ORAL; la IV no llega al colon.',
    'Bacitracina': 'Ya no se usa en C. difficile. Elección: fidaxomicina 200 mg c/12 h por 10 días; alternativa, vancomicina oral 125 mg c/6 h por 10 días (IDSA 2021). La forma inyectable se retiró en EUA por nefrotoxicidad.',
    'Claritromicina / azitromicina': 'H. pylori: en México la primera línea es la cuádruple con bismuto por 14 días. La triple con claritromicina solo si se demostró que la cepa es sensible.',
    'Cloranfenicol': 'La anemia aplásica es idiosincrásica (no depende de la dosis); la mielosupresión reversible sí depende de la dosis.',
    'Clindamicina': 'Desde 2021 la AHA ya no la recomienda para profilaxis de endocarditis por su riesgo de C. difficile. En alergia a penicilina: cefalexina 2 g (si no hubo anafilaxia, angioedema ni urticaria), azitromicina o claritromicina 500 mg, o doxiciclina 100 mg.',
    'Amikacina': 'Hoy se prefiere en una sola dosis diaria (15–20 mg/kg/día) con niveles séricos: mata por concentración máxima y daña menos el riñón.',
    'Tetraciclinas (generalidades)': 'La doxiciclina en ciclos cortos (menos de 21 días) no mancha los dientes y se puede dar a cualquier edad; es elección en rickettsiosis también en niños.',
    'Tetraciclina': 'Ya no se usa en gonorrea por resistencia. En sífilis con alergia a penicilina, la doxiciclina 100 mg c/12 h por 14 días es la alternativa (no en embarazo: ahí se desensibiliza).',
    'Doxiciclina': 'Es la elección en Chlamydia (100 mg c/12 h por 7 días), mejor que azitromicina. No sirve para Trichomonas: ahí va metronidazol. Tomarla con agua y sentado, para evitar esofagitis; puede ir con alimento.',
    'Fluoroquinolonas (generalidades)': 'La FDA pide reservarlas: no usarlas en sinusitis, bronquitis ni cistitis no complicada si hay otra opción. Advertencias: rotura de tendón, neuropatía periférica, empeoran la miastenia grave, hipoglucemia, efectos psiquiátricos y aneurisma o disección de aorta.',
    'Ciprofloxacino (2ª gen.)': 'No es elección en bronquitis aguda (casi siempre es viral) ni en gonorrea. Hay mucha resistencia en E. coli y en Salmonella Typhi.',
    'Nitrofurantoína / nitrofurazona': 'Hoy sí es de primera línea en la cistitis no complicada: 100 mg c/12 h por 5 días (forma de macrocristales). No sirve en pielonefritis porque no alcanza niveles en tejido. Evitar con depuración menor de 30 mL/min y al final del embarazo.',
    'Pirazinamida': 'En el esquema estándar también va etambutol los primeros 2 meses (HRZE).',
    'Etambutol': 'Es parte del esquema estándar desde el inicio (fase intensiva, HRZE) según la NOM-006 y la OMS, no solo para cepas resistentes. Dosis usual de la OMS: 15–25 mg/kg. RAM: neuritis óptica; en niños pequeños se usa con vigilancia.',
    'Estreptomicina': 'También en tuberculosis quedó relegada: la OMS solo la deja como sustituto en casos resistentes cuando no hay amikacina y la cepa es sensible.',
    'Fluoroquinolonas en TB': 'Las útiles son levofloxacino y moxifloxacino; ciprofloxacino y ofloxacino ya no se usan en tuberculosis.',
    'Cicloserina': 'Dosis usual de la OMS: 10–15 mg/kg/día. RAM: psicosis, depresión y convulsiones.',
    'Anfotericina B': 'Candidemia: la primera línea es una equinocandina. Aspergilosis invasora: voriconazol o isavuconazol. Meningitis criptocócica en VIH (OMS 2022): una dosis de anfotericina liposomal 10 mg/kg + flucitosina + fluconazol por 14 días.',
    'Equinocandinas (caspofungina)': 'Son la primera línea en candidemia y candidiasis invasora (guía global 2025); incluye rezafungina, una dosis por semana. No cubren Cryptococcus ni sirven en SNC, ojo o vías urinarias.',
    'Azoles (generalidades)': 'Aspergilosis invasora: voriconazol, isavuconazol o posaconazol. Ketoconazol oral ya casi no se usa por hepatotoxicidad e insuficiencia suprarrenal. Todos alargan el QT menos isavuconazol, que lo acorta.',
    'Fluconazol': 'En la meningitis criptocócica no va solo al inicio: se da con anfotericina y flucitosina, y luego queda como consolidación y mantenimiento. Se pasa a fluconazol en candidemia tras 5 días o más de equinocandina, con paciente estable y cepa sensible.',
    'Griseofulvina': 'Los hombres también deben evitar embarazo en su pareja durante el tratamiento y 6 meses después.',
    'Amantadina / rimantadina': 'Ya NO se recomiendan para tratar ni prevenir influenza: casi todos los virus A circulantes son resistentes (CDC). La amantadina queda para Parkinson.',
    'Oseltamivir': 'Es el antiviral de elección en el embarazo, a la misma dosis. No retrasarlo por esperar la prueba en hospitalizados o de alto riesgo. En riñón se ajusta.',
    'Zanamivir': 'Dosis de tratamiento: 2 inhalaciones (10 mg) DOS veces al día por 5 días, desde los 7 años; una vez al día es la de profilaxis. No usar en asma ni EPOC.',
    'Baloxavir marboxil': 'Desde los 5 años, para tratamiento y profilaxis tras la exposición. No se recomienda en embarazo ni lactancia. Dosis: 40 mg de 20 a 79 kg, 80 mg desde 80 kg.',
    'Aciclovir': 'Zóster: 800 mg 5 veces al día por 7–10 días. Encefalitis herpética: 10 mg/kg IV c/8 h por 14–21 días. En embarazo se puede usar en cualquier trimestre; desde la semana 36 se da como supresión para evitar un brote en el parto.',
    'Valaciclovir / famciclovir': 'Zóster: valaciclovir 1 g c/8 h por 7 días; suele preferirse a aciclovir por comodidad.',
    'Foscarnet': 'RAM principales: nefrotoxicidad y alteraciones de calcio, potasio y magnesio, con convulsiones.',
    'Ganciclovir / valganciclovir': 'RAM principal: neutropenia. Letermovir es para PROFILAXIS de CMV en trasplante; maribavir, para CMV que no responde.',
    'Zidovudina (AZT)': 'Ya no es parte del esquema inicial ni de la profilaxis posexposición preferida. Queda IV en el parto si la carga viral es alta y en el recién nacido.',
    'ITINN (efavirenz, nevirapina…)': 'Efavirenz y nevirapina dejaron de ser primera línea. Hoy se usan doravirina y rilpivirina.',
    'Inhibidores de integrasa': 'Son la base del esquema inicial: bictegravir/TAF/FTC, o dolutegravir + tenofovir + FTC o 3TC, o dolutegravir/lamivudina. Dolutegravir es preferido también en el embarazo. PEP: iniciar antes de 72 h y dar 28 días. PrEP: pastilla diaria de tenofovir/FTC, cabotegravir cada 2 meses o lenacapavir cada 6 meses (CDC 2025). RAM frecuentes: aumento de peso e insomnio.',
    'Saquinavir': 'En desuso. El inhibidor de proteasa que se usa hoy es darunavir potenciado.',
    'Ritonavir': 'Hoy solo se usa a dosis baja, como potenciador (también en Paxlovid). Al inhibir CYP3A4 causa muchas interacciones.',
    'Enfuvirtida': 'Solo de rescate en VIH multirresistente. Otros de rescate: fostemsavir, ibalizumab y lenacapavir.',
    'Interferones': 'Hepatitis C: ya no se usan, se cura con antivirales orales. Hepatitis B: solo peginterferón en casos elegidos.',
    'Remdesivir': 'También sirve en pacientes no hospitalizados de alto riesgo: 3 días IV, iniciando en los primeros 7 días. Hospitalizados: 5 días.',
    'Paxlovid (nirmatrelvir/ritonavir)': 'Primera línea ambulatoria. Iniciar en los primeros 5 días de síntomas y revisar interacciones por el ritonavir.',
    'Molnupiravir': 'Última opción. Evitar en embarazo; solo en adultos.',
    'Anticuerpos monoclonales': 'Casirivimab-imdevimab y bamlanivimab-etesevimab ya no se usan: no neutralizan las variantes actuales. Hoy solo queda pemivibart, como PREVENCIÓN en inmunocomprometidos.',
    'Metronidazol / tinidazol': 'Siempre completar con un amebicida luminal (paromomicina o yodoquinol) para erradicar quistes. La reacción tipo antabús con alcohol está en la etiqueta, pero los estudios controlados no la confirman.',
    'Cloroquina': 'Solo si la cepa es sensible (P. vivax en México y Centroamérica). P. falciparum resistente se trata con combinación con artemisinina.',
    'Quinina y quinidina': 'En paludismo grave ya son segunda opción: la elección es artesunato IV. La quinidina IV dejó de fabricarse en EUA.',
    'Primaquina': 'Medir G6PD antes de darla (hemólisis) y no usar en embarazo. P. falciparum no deja hipnozoítos: ahí una dosis única baja sirve para matar gametocitos.',
    'Artemisinina y derivados': 'Paludismo grave: artesunato IV es la primera elección a cualquier edad y en el embarazo. P. falciparum no complicado: combinación con artemisinina (por ejemplo artemeter-lumefantrina, también en el primer trimestre).',
    'Ivermectina': 'Oncocercosis: 150 µg/kg cada 6 a 12 meses. También es elección en estrongiloidiasis (200 µg/kg) y se usa en escabiosis. Con Loa loa puede causar encefalopatía. México eliminó la oncocercosis en 2015.',
    'Prazicuantel': 'Neurocisticercosis con más de 2 quistes viables: prazicuantel 50 mg/kg/día + albendazol, con corticoide.',
    'Albendazol': 'Los 400 mg en dosis única son para nematodos intestinales. Neurocisticercosis: 15 mg/kg/día en 2 tomas con alimento (máximo 1200 mg) por 10–14 días, con corticoide iniciado antes y revisión del fondo de ojo; con más de 2 quistes se suma prazicuantel (IDSA/ASTMH). No dar si hay hipertensión intracraneal sin controlar. Hidatidosis: 400 mg c/12 h por semanas o meses.',
    'Agonistas dopaminérgicos': 'La fibrosis es de los derivados del cornezuelo (bromocriptina, cabergolina, pergolida), por eso ya no son primera opción; la pergolida se retiró en EUA por valvulopatía. Pramipexol, ropinirol y rotigotina no la causan, pero sí ataques de sueño y conductas impulsivas.',
    'Inhibidores de MAO-B': 'Rasagilina o selegilina sí pueden usarse solas al inicio, con síntomas leves.',
    'Inhibidores de COMT': 'Tolcapona exige vigilar el hígado (insuficiencia hepática); entacapona no. Hay una opción de una toma diaria: opicapona.',
    'Antimuscarínicos': 'Evitarlos en personas mayores o con deterioro cognitivo: dan confusión y empeoran la memoria.',
    'Insulinas prolongadas': 'Glargina U-300 y degludec dan menos hipoglucemia nocturna. Detemir se descontinuó (EUA, fin de 2024). Hay insulina icodec, semanal, aprobada en varios países.',
    'Insulina inhalada': 'Pide espirometría antes de iniciar. El producto de 2007 se retiró; el actual es otro.',
    'Sulfonilureas': 'Glibenclamida SÍ atraviesa la placenta y da más hipoglucemia y macrosomía neonatal: en el embarazo la insulina es la elección (ADA). También se evita en personas mayores y en daño renal; si se usa una, mejor glimepirida o gliclazida.',
    'Metformina': 'Se decide por TFG: contraindicada con menos de 30; no iniciar entre 30 y 45, y si ya la toma, bajar la dosis a la mitad. A largo plazo revisar vitamina B12.',
    'Pioglitazona': 'Contraindicada en insuficiencia cardiaca sintomática (retiene líquidos). Evitar con cáncer de vejiga. Tiene beneficio en hígado graso con esteatohepatitis.',
    'Gliptinas (iDPP-4)': 'No combinarlas con un agonista GLP-1: no suma beneficio. Saxagliptina y alogliptina: evitar en insuficiencia cardiaca.',
    'Análogos de GLP-1': 'Primera opción, sin importar la HbA1c, si hay enfermedad cardiovascular aterosclerosa, obesidad o daño renal. La insuficiencia renal grave solo contraindica a exenatida; los demás se pueden usar. Tirzepatida suma GIP + GLP-1 y baja más peso. Contraindicados con carcinoma medular de tiroides o NEM2.',
    'Inhibidores de SGLT2': 'Van sin importar la HbA1c en insuficiencia cardiaca (con cualquier FEVI) y en enfermedad renal crónica con TFG de 20 o más. Riesgo: cetoacidosis con glucosa casi normal; suspender 3 a 4 días antes de una cirugía.',
    'Propiltiouracilo (PTU)': 'Corrección: el PTU SÍ atraviesa la placenta, igual que el metimazol. Se prefiere antes de concebir y en el primer trimestre porque sus malformaciones son menos graves. Fuera de eso se evita por hepatotoxicidad.',
    'Metimazol / carbimazol': 'Es la elección fuera del primer trimestre. En Graves se da 12 a 18 meses y se decide la suspensión con anticuerpos (TRAb). Fiebre o dolor de garganta: suspender y pedir biometría (agranulocitosis). En el primer trimestre puede dar aplasia cutis y atresia de coanas.',
    'Yodo-131': 'Puede empeorar la orbitopatía de Graves. Evitar el embarazo al menos 6 meses después.',
    'Levotiroxina sódica (T4)': 'Dosis completa: alrededor de 1.6 µg/kg/día; en mayores o cardiópatas iniciar con 12.5–25 µg. En ayunas, lejos de calcio, hierro y antiácidos. TSH a las 6–8 semanas. En el embarazo la necesidad sube 25–30 %.',
    'Liotrix y tiroides desecada': 'No se recomiendan de rutina: la levotiroxina sola es el tratamiento estándar.',
    'Benzodiacepinas': 'Retiro (guía conjunta ASAM 2025): bajar 5–10 % cada 2–4 semanas, y nunca más de 25 % cada 2 semanas; la regla de 25 % por semana es demasiado rápida. Advertencia de recuadro de la FDA (2020): abuso, dependencia y abstinencia; con opioides, muerte por depresión respiratoria. Evitarlas en mayores de 65 años y en estrés postraumático. El riesgo de malformaciones parece bajo en estudios actuales; lo claro es la sedación y abstinencia del recién nacido. La ranitidina se retiró en 2020.',
    'Flumazenil': 'Puede causar convulsiones si hay dependencia a benzodiacepinas o sobredosis de tricíclicos. Como dura 1 h, la sedación puede volver.',
    'Hipnóticos Z': 'Advertencia de recuadro (FDA 2019): sonambulismo y conductas complejas dormido; no usar si ya pasó una vez. Insomnio crónico: la primera línea es la terapia cognitivo-conductual. Si no basta, fármacos por 4 semanas o menos; daridorexant (antagonista de orexina) puede usarse hasta 3 meses o más (guía europea 2023).',
    'Buspirona': 'Tarda de 2 a 4 semanas en actuar.',
}
E2 = [
    ("esp:\"Similar a eritromicina + anaerobios (B. fragilis), Toxoplasma, Pneumocystis, estafilococo resistente a meticilina, Clostridium. Profilaxis de endocarditis en alérgicos a penicilina con valvulopatía antes de procedimientos dentales. Acné (tópica).\"",
     "esp:\"Similar a eritromicina + anaerobios (B. fragilis, con resistencia creciente †), Toxoplasma, Pneumocystis, estafilococo resistente a meticilina, Clostridium perfringens. Acné (tópica). Ya no se usa en profilaxis de endocarditis (AHA 2021 †).\""),
    ("clave:\"Profilaxis de endocarditis en alérgicos a penicilina antes de procedimientos dentales\"", "clave:\"Lincosamida que cubre anaerobios y se asocia mucho a colitis por C. difficile\""),
    ("gonorrea no complicada 125 mg IM unidosis;", "gonorrea no complicada 500 mg IM unidosis (CDC) o 1 g (OMS 2024 †; la clase decía 125 mg);"),
    ("clave:\"Ceftriaxona en meningitis y gonorrea (125 mg IM unidosis)\"", "clave:\"Ceftriaxona en meningitis y gonorrea (500 mg IM unidosis †)\""),
    ("esp:\"Gram + y −. Oral para colitis pseudomembranosa.\"", "esp:\"Sobre todo Gram +. Uso tópico; ya no se usa oral en colitis pseudomembranosa †.\""),
    ("n:\"Bacitracina\",tag:\"Tópica · Gram + y −\"", "n:\"Bacitracina\",tag:\"Tópica · Gram +\""),
    ("Claritromicina + amoxicilina + omeprazol para H. pylori.", "Claritromicina + amoxicilina + omeprazol para H. pylori solo si la cepa es sensible †."),
    ("ram:\"Síndrome del hombre rojo (erupción", "ram:\"Reacción a la infusión, antes «síndrome del hombre rojo» (erupción"),
    ("clave:\"Síndrome del hombre rojo por infusión rápida\"", "clave:\"Enrojecimiento de cara y tronco si se infunde rápido (antes «hombre rojo»)\""),
    ("n:\"Vancomicina\",tag:\"Solo Gram + · síndrome del hombre rojo\"", "n:\"Vancomicina\",tag:\"Solo Gram + · reacción a la infusión\""),
    ("Acné vulgar inflamatorio; gonorrea y sífilis en alérgicos a penicilina.", "Acné vulgar inflamatorio; sífilis en alérgicos a penicilina (en gonorrea ya no †)."),
    ("cervicitis y uretritis no gonocócicas, Chlamydia, Trichomonas.", "cervicitis y uretritis no gonocócicas, Chlamydia."),
    ("esp:\"No son de elección para ningún agente común. Profilaxis y tratamiento de IVU por E. coli.", "esp:\"Nitrofurantoína: primera línea en cistitis no complicada † (la clase decía que no era de elección); profilaxis de IVU por E. coli."),
    ("esp:\"Cepas resistentes a INH y rifampicina. En combinación hasta conocer la sensibilidad; solo genera resistencia.\"", "esp:\"Va en el esquema estándar los primeros 2 meses (HRZE †), hasta conocer la sensibilidad; solo genera resistencia.\""),
    ("esp:\"Solo influenza A, eficacia 70–90%. Profilácticos.\"", "esp:\"Solo influenza A. Ya no se recomiendan por resistencia †; la eficacia de 70–90 % es histórica.\""),
    ("dosis:\"2 inhalaciones al día por 5 días.\"", "dosis:\"2 inhalaciones (10 mg) c/12 h por 5 días †.\""),
    ("esp:\"Protección del feto, profilaxis posexposición a VIH.\"", "esp:\"Protección del feto en el parto y del recién nacido. Ya no es la profilaxis posexposición preferida †.\""),
    ("esp:\"Raltegravir: embarazo.\"", "esp:\"Primera línea del VIH con bictegravir o dolutegravir, también en el embarazo †.\""),
    ("esp:\"Leve a moderado con riesgo elevado de progresión.\"", "esp:\"Se usaron en COVID leve a moderado con riesgo de progresión; ya no neutralizan las variantes actuales †.\""),
    ("clave:\"Bloquean la entrada del virus; se usan en los primeros 10 días\"", "clave:\"Bloqueaban la entrada del virus; perdieron eficacia con las variantes nuevas\""),
    ("esp:\"Erradica formas exoeritrocíticas de P. falciparum y P. vivax; forma gametocítica en los 4 plasmodios.", "esp:\"Erradica las formas hepáticas (hipnozoítos) de P. vivax y P. ovale; forma gametocítica en los 4 plasmodios (P. falciparum no tiene hipnozoítos †)."),
    ("esp:\"Forma eritrocítica: infecciones graves y especies resistentes a cloroquina.\"", "esp:\"Forma eritrocítica: especies resistentes a cloroquina. En casos graves, solo si no hay artesunato IV †.\""),
    ("clave:\"Elección en neurocisticercosis e hidatidosis, 400 mg dosis única\"", "clave:\"Elección en neurocisticercosis (15 mg/kg/día por 10–14 días) e hidatidosis\""),
    ("dosis:\"Adultos: dosis única de 400 mg (2 tabletas).\"", "dosis:\"Nematodos intestinales: dosis única de 400 mg (2 tabletas). Neurocisticercosis: 15 mg/kg/día por 10–14 días †.\""),
    ("Glibenclamida atraviesa poco la placenta: alternativa en embarazo.", "Glibenclamida sí atraviesa la placenta: en embarazo se prefiere insulina †."),
    ("esp:\"Opción más segura en embarazo (1er trimestre): atraviesa muy poco la placenta.\"", "esp:\"Opción preferida en el 1er trimestre del embarazo. Atraviesa la placenta igual que el metimazol, pero sus malformaciones son menos graves †.\""),
    ("mantenimiento 5–10 mg/día por 12–24 meses.", "mantenimiento 5–10 mg/día; en total 12–18 meses †."),
    ("perla:\"Retirar reduciendo 25% de la dosis por semana.", "perla:\"Retirar bajando 5–10 % cada 2–4 semanas † (la clase decía 25 % por semana)."),
    ("clave:\"Abren el canal de Cl⁻ con más frecuencia; se retiran bajando 25% por semana\"", "clave:\"Abren el canal de Cl⁻ con más frecuencia; se retiran muy poco a poco\""),
    # temas
    ("{h:\"Primera línea: I R P E\"", "{h:\"Actualizado (NOM-006 y OMS 2025) †\",l:[\"El esquema estándar lleva 4 fármacos los 2 primeros meses: isoniacida, rifampicina, pirazinamida y ETAMBUTOL; luego 4 meses de isoniacida + rifampicina\",\"NOM-006 (50 kg o más): diario 2 meses (60 dosis) y luego 3 veces por semana (45 dosis). La OMS prefiere toma diaria todo el tiempo\",\"Opción de 4 meses desde los 12 años: isoniacida, rifapentina, pirazinamida y moxifloxacino\",\"Resistente a rifampicina: 6 meses por vía oral con BPaLM (bedaquilina, pretomanid, linezolid, moxifloxacino), ya sin inyectables\",\"Infección latente: 3 meses de isoniacida + rifapentina semanal, o 4 meses de rifampicina\"]},\n     {h:\"Primera línea: I R P E\""),
    ("\"Fase intensiva, 2 meses: I + R + P\"", "\"Fase intensiva, 2 meses: I + R + P + E † (la clase la vio sin etambutol)\""),
    ("\"Solo A: amantadina, rimantadina (canal M2)\"", "\"Solo A: amantadina, rimantadina (canal M2); ya no se recomiendan por resistencia †\""),
    ("\"Intestinal aguda: metronidazol, diloxanida, metronidazol + yodoquinol, tinidazol, cloroquina, paromomicina\"", "\"Intestinal aguda: metronidazol o tinidazol, y DESPUÉS un luminal (paromomicina, yodoquinol o diloxanida) †\""),
    ("\"Absceso hepático: metronidazol, diloxanida\"", "\"Absceso hepático: metronidazol o tinidazol, y después un luminal †\""),
    ("\"Grave multirresistente: artemisinina\"", "\"Grave: artesunato IV † · P. falciparum no complicado: combinación con artemisinina †\""),
    ("{h:\"Objetivos de HbA1c (GPC)\"", "{h:\"Actualizado (ADA 2026) †\",l:[\"El fármaco se elige por la enfermedad acompañante, sin importar la HbA1c\",\"Enfermedad cardiovascular aterosclerosa: agonista GLP-1 o iSGLT2\",\"Insuficiencia cardiaca: iSGLT2. Con FEVI conservada y obesidad: también agonista GLP-1 o tirzepatida\",\"Enfermedad renal (TFG 20–60 o albuminuria): iSGLT2 o agonista GLP-1; con TFG menor de 30, agonista GLP-1\",\"Obesidad: semaglutida o tirzepatida\",\"Antes que insulina, un agonista GLP-1. Insulina si HbA1c mayor de 10 %, glucosa de 300 o más, o síntomas catabólicos\",\"Meta general de HbA1c: menor de 7 %, menos estricta en personas frágiles\"]},\n     {h:\"Objetivos de HbA1c (GPC)\""),
    ("{h:\"Trastornos de ansiedad\",l:[\"Ansiedad generalizada\",\"Ansiedad social\",\"Fobias\",\"Trastorno de pánico\",\"Estrés postraumático\",\"Trastorno obsesivo-compulsivo\"]}", "{h:\"Trastornos de ansiedad\",l:[\"Ansiedad generalizada\",\"Ansiedad social\",\"Fobias\",\"Trastorno de pánico\",\"Estrés postraumático (en el DSM-5 va aparte: trauma y estrés †)\",\"Trastorno obsesivo-compulsivo (también es grupo aparte en el DSM-5 †)\"]}"),
    ("intro:\"Reducción de la actividad de las neuronas dopaminérgicas inhibitorias de la sustancia negra y el cuerpo estriado:", "intro:\"Pérdida de las neuronas dopaminérgicas de la sustancia negra que proyectan al cuerpo estriado:"),
    ("const FIELDS=[[\"mec\",\"Mecanismo\"],[\"esp\",\"Espectro / usos\"],[\"dosis\",\"Dosis\"],[\"fc\",\"Farmacocinética\"],[\"ram\",\"RAM\"],[\"ci\",\"Contraindicaciones\"]];",
     "const FIELDS=[[\"mec\",\"Mecanismo\"],[\"esp\",\"Espectro / usos\"],[\"dosis\",\"Dosis\"],[\"fc\",\"Farmacocinética\"],[\"ram\",\"RAM\"],[\"ci\",\"Contraindicaciones\"],[\"act\",\"Actualizado †\"]];"),
    ("d.perla,d.preg].filter", "d.perla,d.act,d.preg].filter"),
    ("contrasta dosis con tu bibliografía.", "contrasta dosis con tu bibliografía. Lo marcado con † no viene de las diapositivas: es la actualización con guías vigentes (dic 2026). Las letras de embarazo (A, B, C, D, X) son históricas: la FDA las retiró de las etiquetas en 2015."),
]


def dos():
    s = open(F2, encoding='utf-8').read()
    for v, n in E2:
        if n is not None:
            s = cambiar(s, v, n, 'farmacologia-ii')
    for nombre, txt in ACT.items():
        linea = '\n  act:' + js(txt) + ','
        ini = s.find('n:' + js(nombre) + ',tag:')
        if ini < 0:
            ini = s.find('n:' + js(nombre))
        if ini < 0:
            raise SystemExit('sin fármaco: ' + nombre)
        fin = s.find('{t:"', ini)
        fin = fin if fin > 0 else len(s)
        trozo = s[ini:fin]
        trozo = re.sub(r'\n  act:"(?:[^"\\]|\\.)*",', '', trozo)
        k = trozo.rfind('clave:')
        trozo = trozo[:k].rstrip(' \n') + linea + '\n  ' + trozo[k:]
        s = s[:ini] + trozo + s[fin:]
    open(F2, 'w', encoding='utf-8').write(s)


# ── Farmacología básica ─────────────────────────────────────────────
F1 = os.path.join(RAIZ, 's3', 'farmacologia', 'index.html')
E1 = [
    # Historia
    ("[\"Amrinona (inotrópico +)\",\"Erecciones\",\"Sildenafil, vardenafil\"]", "[\"Sildenafil, en estudio como antianginoso † (la clase citó a la amrinona)\",\"Erecciones\",\"Sildenafil, vardenafil\"]"),
    ("[\"¿De qué efecto secundario de la amrinona surgió el sildenafil?\",\"Erecciones.\"]", "[\"¿De qué efecto secundario surgió el uso actual del sildenafil?\",\"Erecciones, vistas al estudiarlo como antianginoso †.\"]"),
    ("[\"1936\",\"Insulina;", "[\"1922 †\",\"Primera insulina en un paciente (Banting y Best)\"],[\"1936\",\"Insulina de acción prolongada (protamina-zinc †);"),
    ("(Jenner, 1789:", "(Jenner, 1796 †:"),
    ("[\"Anticuerpos\",\"Infliximab, etanercept\"]", "[\"Anticuerpos\",\"Infliximab; etanercept (en rigor es una proteína de fusión, no un anticuerpo †)\"]"),
    # RAM
    ("\"Categorías FDA en embarazo: A (sin riesgo), B, C, D, X (contraindicado).\"", "\"Categorías FDA en embarazo: A (sin riesgo), B, C, D, X (contraindicado). La FDA las retiró en 2015; hoy la etiqueta describe el riesgo en texto †.\""),
    # Farmacovigilancia
    ("NOM-220-SSA1-2002 regula la farmacovigilancia en México.", "NOM-220-SSA1-2016 regula la farmacovigilancia en México † (la clase vio la de 2002)."),
    ("[\"Norma mexicana de farmacovigilancia\",\"NOM-220-SSA1-2002.\"]", "[\"Norma mexicana de farmacovigilancia\",\"NOM-220-SSA1-2016 (sustituyó a la de 2002 y a la de 2012 †).\"]"),
    # AINE
    ("{q:\"El ibuprofeno está contraindicado en el embarazo a partir de la semana:\",o:[\"12\",\"20\",\"24\",\"36\"],a:2,e:\"A partir de la semana 24.\"}", "{q:\"El ibuprofeno debe evitarse en el embarazo a partir de la semana:\",o:[\"10\",\"12\",\"20\",\"36\"],a:2,e:\"Desde la semana 20 por oligohidramnios (FDA 2020 †); desde la 30 además puede cerrar el conducto arterioso. La clase decía 24.\"}"),
    ("\"Contraindicado desde la semana 24 (", "\"Evitar desde la semana 20 (FDA 2020 †; la clase decía 24) ("),
    ("Para dolor osteoarticular conviene iniciar con paracetamol.", "Para dolor osteoarticular la clase inicia con paracetamol; hoy se prefiere un AINE tópico y luego oral, porque el paracetamol aporta poco †."),
    ("[\"Cortisol / hidrocortisona\",\"0.8\",\"0.8\",\"25\"],[\"Cortisona\",\"1\",\"1\",\"20\"]", "[\"Cortisol / hidrocortisona †\",\"1\",\"1\",\"20\"],[\"Cortisona †\",\"0.8\",\"0.8\",\"25\"]"),
    # Colinérgicos
    ("bradicardia 0.5–1 mg; RCP/bradicardia 0.5 mg, no rebasar 10 mg.", "bradicardia 1 mg c/3–5 min, máximo 3 mg (AHA 2025 †; la clase decía 0.5 mg); ya no se usa de rutina en el paro."),
    ("No es primera elección en broncoespasmo: 1.º corticoides, 2.º β2 adrenérgicos, 3.º anticolinérgicos.", "No es primera elección en broncoespasmo agudo: 1.º β2 de acción rápida, 2.º corticoide sistémico temprano, 3.º ipratropio si es grave (GINA †; la clase ponía primero el corticoide)."),
    ("[\"Orden en broncoespasmo\",\"1.º corticoides, 2.º β2 agonistas, 3.º anticolinérgicos (ipratropio).\"]", "[\"Orden en broncoespasmo agudo\",\"1.º β2 de acción rápida, 2.º corticoide sistémico temprano, 3.º ipratropio si es grave (GINA †).\"]"),
    ("Glaucoma: el crónico hoy se trata con otros fármacos (β-bloqueantes);", "Glaucoma: el crónico hoy se trata primero con análogos de prostaglandina (latanoprost) o láser, y luego β-bloqueantes †;"),
    # Galénico
    ("\"Buenas prácticas de fabricación: NOM-241-SSA1-2012.\"", "\"Buenas prácticas de fabricación de medicamentos: NOM-059-SSA1-2015 † (la NOM-241 que citó la clase es de dispositivos médicos).\""),
    ("conforme a las NOM de calidad: NOM-241-SSA1-2012.", "conforme a las NOM de calidad: NOM-059-SSA1-2015 para medicamentos † y NOM-241 (hoy la de 2025) para dispositivos médicos."),
    ("[\"NOM de buenas prácticas de fabricación\",\"NOM-241-SSA1-2012.\"]", "[\"NOM de buenas prácticas de fabricación de medicamentos\",\"NOM-059-SSA1-2015 †. La NOM-241 es de dispositivos médicos.\"]"),
    # Adrenérgicos
    ("En choque cardiogénico y séptico, la dopamina es de elección tras corregir la hipovolemia.", "En choque séptico el vasopresor de elección es la NORADRENALINA, no la dopamina (Surviving Sepsis 2026 †); la dopamina da más arritmias."),
    ("Uso en emergencias: crisis anafiláctica (1. adrenalina, 2. corticoides, 3. antihistamínicos)", "Uso en emergencias: crisis anafiláctica (adrenalina IM 0.01 mg/kg, máximo 0.5 mg, en el muslo; se repite a los 5–15 min. Corticoides y antihistamínicos son secundarios y nunca la retrasan †)"),
    ("\"Relajante uterino: amenaza de parto prematuro.", "\"Relajante uterino: amenaza de parto prematuro (en desuso; hoy nifedipino o indometacina †)."),
    ("\"Duración 12 h; profilaxis y tratamiento de asma y EPOC.\"", "\"Duración 12 h; profilaxis y tratamiento de asma y EPOC. En asma siempre junto con corticoide inhalado †.\""),
]
NOTAS = [  # (texto dentro de la sección tras el cual va, nota)
    ("rams", "Teratogenicidad", "Actualizado (FDA 2015) †: las letras A, B, C, D y X se retiraron. La etiqueta actual tiene tres apartados en texto: embarazo, lactancia, y mujeres y hombres con potencial reproductivo. Las letras siguen apareciendo en exámenes."),
    ("farmacovigilancia", "NOM-220-SSA1-2002 y causalidad", "Actualizado (NOM-220-SSA1-2016, vigente) †: sustituyó a las anteriores. La sospecha grave se notifica en 7 días naturales como máximo y la no grave en 90; dos o más casos graves iguales con el mismo lote, en 48 horas. La causalidad «dudosa» ahora se llama «improbable». Separa gravedad (grave o no grave) de intensidad (leve, moderada, severa)."),
    ("interacciones", "Interacciones con alcohol (etanol)", "Precisión †: con metronidazol la mayoría de los estudios controlados no confirma el efecto antabús, aunque la etiqueta lo sigue advirtiendo. Con nitrofurantoína se descartó. Sí está documentado con disulfiram y con cefalosporinas de cadena metiltiotetrazol (cefoperazona, cefotetán, cefamandol). Con metformina y mucho alcohol el riesgo principal es la acidosis láctica. La ranitidina se retiró en 2020."),
    ("antiinflamatorios", "AINE: COX-1 vs COX-2", "Precisión †: el riesgo de infarto e ictus es de casi todos los AINE, no solo de los coxibs; el diclofenaco se parece a un coxib y tiene las mismas contraindicaciones cardiovasculares. El que menos riesgo parece dar es naproxeno. El efecto del AAS dura lo que vive la plaqueta, 7 a 10 días."),
    ("antiinflamatorios", "Paracetamol, ketorolaco y AINE en situaciones especiales", "Actualizado †: FDA 2020 pide evitar los AINE desde la semana 20 de embarazo; el AAS a dosis baja para prevenir preeclampsia es la excepción. Ketorolaco: máximo 5 días sumando todas las vías."),
    ("antiinflamatorios", "Analgésicos opioides", "Actualizado †: codeína y tramadol están contraindicados en menores de 12 años y en menores de 18 tras amigdalectomía; tampoco se aconsejan en la lactancia (FDA 2017). Tramadol puede dar convulsiones y síndrome serotoninérgico. En sobredosis se titula naloxona hasta que respire bien; la meta es la ventilación, no despertar al paciente."),
    ("colinergicos", "Agonistas indirectos (anticolinesterasas)", "Precisión †: en intoxicación por organofosforados la atropina se inicia con 1–2 mg IV y se duplica cada 5 min hasta secar las secreciones bronquiales; la pupila no es la meta. Se agrega pralidoxima, que reactiva la enzima, y benzodiacepina si convulsiona."),
    ("adrenergicos", "Agonistas β", "Actualizado (GINA) †: en asma ya no se usa salbutamol solo. El rescate preferido es corticoide inhalado + formoterol; si se usa salbutamol, debe acompañarse de corticoide inhalado."),
    ("adrenergicos", "Bloqueantes β («-olol»)", "Precisión †: en insuficiencia cardiaca con FEVI reducida solo bajan la mortalidad bisoprolol, carvedilol y metoprolol succinato. En hipertensión sin otra indicación ya no son primera línea."),
]


def uno():
    s = open(F1, encoding='utf-8').read()
    for v, n in E1:
        if n is not None:
            s = cambiar(s, v, n, 'farmacologia')
    for uid, sec, nota in NOTAS:
        if nota in s:
            continue
        i = s.find('id:"%s"' % uid)
        k = s.find('["%s",`' % sec, i)
        if k < 0:
            raise SystemExit('sin sección: ' + sec)
        f = re.compile(r'`\]').search(s, k).start()
        s = s[:f] + '\n  ${N(' + js(nota) + ')}' + s[f:]
    open(F1, 'w', encoding='utf-8').write(s)


def esquema():
    # el SVG de tuberculosis va incrustado en la guía; fuente: tools-farmaco/esquemas.py
    s = open(F2, encoding='utf-8').read()
    s2 = s.replace('I%20%2B%20R%20%2B%20P%20(%2B%20E%20o%20S%20si%20hay%20resistencia)', 'I%20%2B%20R%20%2B%20P%20%2B%20E%20%E2%80%A0')
    if s2 != s:
        open(F2, 'w', encoding='utf-8').write(s2)


if __name__ == '__main__':
    dos()
    uno()
    esquema()
    print('Farmacología: listo')
