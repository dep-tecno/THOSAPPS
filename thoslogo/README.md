# THOSLOGO

Fitxers de l'aplicació THOSLOGO.

- Entrada pública: [thoslogo.html](../thoslogo.html).
- Editor i intèrpret de LOGO a [index.html](index.html).
- Models de les pràctiques a [practices.js](practices.js) i [expansion.js](expansion.js), corrector i quadern a [notebook.js](notebook.js) i estils a [notebook.css](notebook.css).
- Plantilles i solucions comentades a [solutions.js](solutions.js).
- Informes individuals a [report.js](report.js) i [report.css](report.css).
- Imatge de la targeta: [thoslogo.png](thoslogo.png).

La portada conserva l'enllaç públic i utilitza la imatge d'aquesta carpeta. L'entrada pública carrega index.html dins d'un iframe.

## Quadern de pràctiques

1. Prem **Quadern** i tria una de les 20 famílies. Cada família té 10 targetes amb la imatge de cada repte. Si ja tens un fitxer `.thoslogo`, obre’l des de la pantalla de famílies.
2. Selecciona una pràctica per consultar-ne l’enunciat i el model ampliat. La primera vegada, escriu el nom o un àlies i, si vols, el grup. Prem **Crea el quadern i comença**. En les pràctiques següents, prem **Programa**.
3. A l’editor, prem el títol de la pràctica per tornar a consultar el model. El punt blanc marca l’origen i cada quadrícula fa 50 passos. **Guia** superposa el traç discontinu i està activa d’entrada a les tres primeres famílies. **Pista** dona una orientació. La guia queda fora de la imatge PNG.
4. Prem **EXECUTAR**. Cada execució amb instruccions comença amb el llenç en blanc i la tortuga a l’origen. Compta com a intent encara que l’aturis. Només s’avaluen els programes que acaben. El corrector compara els segments i els textos amb el model, comprova els requisits de la pràctica i admet diferents recorreguts. Treballa sense GOMA.
5. Una estrella indica que has resolt el repte. En guanyes tres si compleixes el límit d’ordres i dues si el superes en una o dues ordres. Cada ordre es compta una vegada al codi, també REPETEIX i SI. **Següent** busca una pràctica pendent de la mateixa família abans de passar a la següent. Cada família completa dona una insígnia. En completar el quadern pots imprimir el diploma de les 200 pràctiques, amb un màxim de 600 estrelles.
6. **Quadern → Desa** descarrega l’últim codi de cada pràctica, els intents, la millor puntuació i la pràctica actual. Desa’l abans de tancar la pestanya. A l’aula, fes **Quadern → Tanca el quadern** per eliminar la còpia temporal i recuperar el programa lliure.

### Informe de l’alumne

1. Obre una pràctica i prem **Informe**, al costat del títol de l’editor. Pots escriure el procediment, els càlculs, la resposta i les conclusions abans o després de fer la pràctica.
2. Executa el programa fins al final per incloure-hi el dibuix real, el codi, la data d’execució, les coordenades i l’angle finals, el nombre d’ordres i la longitud traçada. Aquesta longitud compta els trams dibuixats més d’una vegada i exclou els salts amb el llapis aixecat. Si fas NETEJA, només es conserven els traços posteriors.
3. La gràfica recull fins als deu darrers intents completats des que utilitzes aquesta versió. La puntuació de l’intent i la millor puntuació es mostren per separat. Els programes aturats no generen resultats. Si canvies el codi, torna’l a executar per actualitzar l’informe.
4. Prem **Imprimeix / Desa en PDF** i tria la destinació d’impressió. Amb **Quadern → Desa** també conserves al fitxer editable les respostes, la gràfica i les dades del darrer programa completat si encara coincideix amb el codi.

### Les 200 pràctiques

Les pràctiques 1–60 conserven la numeració, el progrés, les insígnies inicials i el diploma propi. Les pràctiques 61–100 amplien les deu primeres famílies amb quatre reptes cadascuna. Per això, després de la pràctica 6, la mateixa família continua amb la 61.

| Pràctiques | Família | Pràctiques | Família |
|---|---|---|---|
| 101–110 | Art píxel | 151–160 | Tipografia LOGO |
| 111–120 | Animals | 161–170 | Il·lusions en 3D |
| 121–130 | Vehicles | 171–180 | Flors i espirals |
| 131–140 | Arquitectura | 181–190 | Mosaics i sanefes |
| 141–150 | Missió espacial | 191–200 | Reptes mestres |

Als models amb punts seleccionables, prem qualsevol vèrtex per consultar-ne les coordenades o recorre els punts amb les fletxes. Aquesta consulta no compta com a ajuda.

### Ajudes de cada pràctica

Prem el títol de la pràctica, damunt de l’editor, per obrir la fitxa. Pots tancar-la sense perdre el codi.

| Botó | Quan està disponible | Què hi trobaràs |
|---|---|---|
| Pista | Sempre | Una orientació per triar el primer pas o calcular un gir. |
| Ajuda | Després de 2 intents fallits | Una plantilla de codi. Substitueix els signes `?` per les ordres o els valors que falten. |
| Solució | Després de 4 intents fallits | Un programa complet amb comentaris que expliquen els passos. |

Cada pràctica té el seu recompte. Només s’hi sumen els programes que acaben i que el corrector considera incorrectes. Si atures el programa, el deixes buit o un error impedeix que s’executi, no sumes cap intent fallit.

Les ajudes no canvien el codi ni les estrelles. La targeta indica **Autònoma** si has superat la pràctica per primera vegada sense consultar cap ajuda i **Amb suport** si n’has consultat alguna abans. Pots consultar una ajuda més tard sense canviar aquest resultat. Activar la guia de dibuix no compta com a consulta.

El fitxer conserva les ajudes consultades, els intents fallits i el resultat de la primera vegada que superes la pràctica. Els quaderns antics mantenen el codi, els intents i les estrelles. Com que no registraven les consultes ni els intents fallits, el recompte de fallades comença a zero i les pràctiques ja superades indiquen **Sense registre anterior**.

El quadern funciona sense compte. Les dades del fitxer són editables i l’últim codi pot ser diferent del que va obtenir la millor puntuació. Per avaluar la feina, revisa i executa els programes.

Les llibreries i la font mantenen les adreces completes. El logo continua tornant a https://tecno-apps.cat/ i el desat local conserva la clau thoslogo_v1_code.

L'HTML antic de l'arrel s'ha retirat. Per compartir l'app, utilitzeu https://tecno-apps.cat/thoslogo.html.
