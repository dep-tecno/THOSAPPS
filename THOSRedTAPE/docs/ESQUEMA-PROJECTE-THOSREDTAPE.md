# Projecte local THOSRedTAPE — proposta de format v1

La Fitxa, la Programació i el Seguiment comparteixen el mateix projecte v1. Les dades de cada grup es tracten localment.

## Versions del catàleg

El camp opcional `curriculum.catalogVersion` conté el prefix `cv1-` seguit dels primers 12 caràcters de `catalogHash`. Identifica la còpia curricular del projecte. Es valida el resum SHA-256 complet. Els projectes anteriors es poden recuperar sense aquest camp i el reben en desar la Fitxa de nou, mantenint el catàleg original. La versió de l’esquema continua sent 1.

La validació del fitxer admet esborranys. La descàrrega definitiva i l’entrada a la Programació comproven sabers, competències i criteris de cada SA o UD. El Seguiment avisa si la selecció queda pendent per a la Programació.

## Documents de referència per als tràmits següents

- `XXX0000 Prog Programació plantilla v3.0 - ESO-BATX.docx`: prototipus de la Programació didàctica per a ESO i BATX. Amplia la planificació compartida amb metodologia, inclusió, recursos i desenvolupament detallat de cada SA.
- `1202RG021ESO1006_Seguiment_TEC1A.docx`: prototipus de Seguiment o memòria per grup. Conté dades reals d'un exemple i serveix per entendre l'estructura, sense traslladar-ne noms, resultats ni valoracions al projecte d'un altre professor.

Els prototips orienten els futurs generadors; els camps del JSON han de seguir les dades que necessiten, sense donar per definitius els textos o els valors de l'exemple.

## Principis

- La Fitxa d'inici és l'origen de la identificació i de la planificació comuna. El seu JSON descarregable és la base de la Programació didàctica i del Seguiment. Cada tràmit reutilitza aquestes dades i afegeix només les seves dades pròpies.
- La Fitxa, la Programació i el Seguiment comparteixen les SA, les hores previstes, les dates, els sabers, les competències i els criteris seleccionats. La Fitxa també desa quines competències es treballen a cada SA. Els canvis en la planificació comuna han de ser visibles als altres tràmits en tornar a obrir el projecte actualitzat.
- El Seguiment pren les hores **programades** del projecte. Les hores realitzades, els PI, els resultats, els acords i les valoracions s'introdueixen o confirmen a part.
- Els resultats del punt 6 del Full de seguiment provenen d’un XLSX d’un sol grup. El docent el carrega al primer pas. Les dades de notes es tracten en memòria i el JSON original queda intacte.
- El fitxer és local. La importació és voluntària; no hi ha servidor ni desament automàtic remot.
- Els textos curriculars seleccionats queden copiats al projecte juntament amb la referència i l'empremta del catàleg. Això permet reproduir un document antic i detectar canvis de catàleg.

## Estructura compartida

Exemple abreujat de les dades comunes i de la futura ampliació de Programació. Els fitxers exportats realment inclouen també el bloc `fitxa` descrit més avall; aquest exemple, per si sol, no és un fitxer importable. Per a una optativa pròpia de l'ESO, `identificacio` afegeix `tipusMateria: "optativa-centre"`, `materiaMare`, `materiaMareFitxa`, `quatrimestre: null`, `quatrimestreInici` i `quatrimestreFi`; `planificacio.unitatTemporal` passa a `quatrimestre` i la durada lectiva és de quatre mesos (`periode.duradaLectivaMesos: 4`) i les SA duen `quatrimestre: null` amb dates orientatives generades automàticament; no es desa grup/cohort ni es tria període. En matèries anuals es conserva `trimestre` i la temporalitat és `anual`.

```json
{
  "format": "thosredtape-project",
  "schemaVersion": 1,
  "projectId": "uuid-generat-localment",
  "savedAt": "2026-11-27T12:00:00+01:00",
  "identificacio": {
    "centre": "Institut Thos i Codina",
    "codiCentre": "08046748",
    "municipi": "Mataró",
    "professor": "Nom del professor",
    "departament": "",
    "cursAcademic": "2026–2027",
    "etapa": "ESO",
    "nivell": "2n",
    "materia": "Tecnologia i Digitalització",
    "codiDocumental": ""
  },
  "curriculum": {
    "catalogId": "eso-175-2022:tecnologia-i-digitalitzacio:2",
    "normativa": "Decret 175/2022",
    "font": "URL o referència curricular",
    "catalogVersion": "cv1-0123456789ab",
    "catalogHash": "sha256-del-registre-curricular",
    "competencies": [
      {
        "id": "CE1",
        "enunciat": "Text curricular seleccionat",
        "fraseAlumnat": "Frase estàndard de la Fitxa",
        "criteris": [{"id": "1.1", "enunciat": "Text curricular del criteri"}]
      }
    ],
    "sabers": [{"id": "saber-001", "enunciat": "Text curricular del saber", "bloc": "Bloc curricular, si consta a la font"}]
  },
  "planificacio": {
    "horesSetmanals": 2,
    "setmanesEstimades": 33,
    "horesMarge": 3,
    "situacions": [
      {
        "id": "sa-uuid-local",
        "titol": "Títol de la situació",
        "origen": "proposta-catalog|contingut-propi",
        "contingutOrigen": "Contingut escollit pel professor",
        "horesPrevistes": 12,
        "trimestre": 1,
        "dataInici": "2026-09-14",
        "saberIds": ["saber-001"],
        "competenciaIds": ["CE1"]
      }
    ],
    "avaluacio": {
      "instruments": [{"nom": "Projectes i prototips", "pes": 30}],
      "text": "Text revisat pel professor",
      "recuperacio": "Text revisat pel professor"
    },
    "bibliografia": [{"titol": "Referència de la Fitxa", "url": "https://exemple.invalid/font"}]
  },
  "programacio": {
    "ambit": "Àmbit proposat i confirmat",
    "moodleCursUrl": "https://exemple.invalid/curs",
    "gestioDocumental": {
      "versioActual": "1.0",
      "actualitzatPer": "Nom del professor",
      "carrecActualitzacio": "Professor/a",
      "dataActualitzacio": "2026-11-27",
      "modificacions": "Creació inicial de la programació",
      "revisatPer": null,
      "aprovatPer": null,
      "distribucio": ["Web pública", "Web de Qualitat", "Correu electrònic"],
      "historial": [{"versio": "1.0", "data": "2026-11-27", "resum": "Creació inicial de la programació", "responsable": "Nom del professor"}]
    },
    "metodologiaText": "Text general i organització revisats",
    "radiografiaInclusioUrl": "",
    "espaisCentre": [{"id": "aula-ordinaria", "nom": "Aula ordinària", "equipament": []}],
    "espaisConfirmatsIds": ["aula-ordinaria"],
    "recursosConfirmats": ["Portàtil", "Moodle"],
    "bibliografiaAddicional": [{"titol": "Referència utilitzada", "url": "https://exemple.invalid/font"}]
  },
  "seguiments": []
}
```

Les cadenes de l'exemple són il·lustratives. El fitxer real contindrà totes les competències i els sabers seleccionats, tots els instruments de qualificació i totes les SA. Els IDs de SA seran estables encara que es reordenin. Els IDs de sabers no dependran de la posició en una llista. `competenciaIds` de cada SA només pot contenir IDs de competències seleccionades a `curriculum.competencies`.

La Fitxa exporta el projecte amb `programacio: null`. En obrir-lo al generador de Programació, es crea en memòria l'objecte `programacio` amb propostes i dades pròpies d'aquell tràmit; l'exemple anterior representa aquest estat durant una sessió, no un segon JSON descarregat. La bibliografia curricular i les SA continuen a la part compartida. El desenvolupament del punt 9 es genera a partir de les dades comunes, regles deterministes i fragments didàctics revisats quan n'hi ha; no cal duplicar-lo com a text desat al JSON de la Fitxa. Les correspondències aproximades també s'aboquen al Word editable perquè el professor les pugui corregir directament allí, sense un pas addicional de validació a la Fitxa o a la Programació. L'enllaç del Moodle s'introdueix una vegada a `programacio.moodleCursUrl` i es reutilitza a totes les SA del Word. L'historial de versions només canvia mitjançant l'acció explícita «Nova versió» i es reflecteix al Word; la Programació actual no exporta aquest estat com a JSON.

## Reutilització a la Programació: apartat 2, Competències específiques

- La Fitxa d'inici proposa les competències de cada SA a partir de la planificació curricular i permet que el professor les marqui o desmarqui. Aquesta selecció queda desada a `planificacio.situacions[].competenciaIds` en el JSON descarregable.
- En obrir aquest JSON, la Programació construeix l'apartat 2 amb les SA i les competències ja definides. Cada fila correspon a una SA; les columnes de competències es generen segons la matèria i les seleccions desades, sense un nombre fix de SA ni de CE. La relació es representa amb les creus de la plantilla Word.
- La Programació no torna a preguntar les dades que ja provenen de la Fitxa. Si el professor ajusta una relació SA–competència, es modifica la planificació comuna en memòria i el Word generat en aquella sessió. El JSON d'entrada no es reescriu ni se'n descarrega un d'actualitzat.

Per a l'Institut Thos i Codina, `codiCentre` es proposa com a `08046748` i omple el camp «Codi de la programació» del prototip. És una cadena per conservar el zero inicial. `codiDocumental` és un camp diferent de la Fitxa d'inici. Si el centre canvia, el codi de centre es pot modificar.

## Importació al Full de seguiment

- `planificacio.situacions` determina l’ordre i el nombre de files. `organitzacio` amb valor `UD` indica unitats didàctiques. Si val `SA` o manca en un projecte anterior, es mantenen les situacions d’aprenentatge del fitxer.
- Cada fila conserva l’identificador, el títol, els continguts d’origen, els sabers, les competències, la data d’inici, el trimestre i les hores previstes. L’optativa de centre fa servir la matèria mare i el període de quatre mesos del JSON. Si el període no té dates, no se n’inventen.
- El text de `repteIntegrat` és el que apareix dins la UD. La Programació i el Seguiment utilitzen el mateix lector. Si les propostes seleccionades de `fitxa.state.sa` amb el mateix identificador reprodueixen el text exportat, se separen per proposta, respectant els salts de línia interns. En cas contrari es conserva el text com un sol repte.
- Una fusió compta una vegada. El Full requereix almenys una fila i un títol i hores enteres positives per fila. Les hores realitzades només es consignen si el docent les introdueix o confirma.
- L’única pestanya de l’XLSX dona el nom del grup. El docent revisa les columnes de número, nom, cognoms, tres trimestres i total del curs. L’etapa determina si s’interpreten categories d’ESO o qualificacions de Batxillerat de 0 a 10. Les notes que falten queden pendents de revisió.
- Es genera un únic Word editable. El docent pot incloure al punt 9 els noms que ha revisat. El tràmit no torna a exportar el JSON.

## Descàrrega i importació

- **Fitxa d'inici:** permet desar i tornar a obrir el projecte JSON. També pot descarregar el Word i el projecte en un ZIP. Valida format, versió, valors i referències abans de carregar un JSON; si substitueix una edició oberta, mostra un resum i demana confirmació.
- **Programació anual:** al començament només mostra «Obre JSON de la Fitxa». Després de la importació, el pas final ofereix únicament «Descarrega Programació (Word)». No hi ha exportació de JSON ni ZIP en aquest tràmit. Els ajustos de la Programació es mantenen mentre la pàgina és oberta i passen al DOCX; recarregar-la requereix tornar a importar el JSON de la Fitxa i perd els ajustos fets només en aquesta sessió.
- Si el catàleg de la Fitxa ha canviat, avisar i recuperar la versió desada. Per utilitzar el catàleg actual es pot iniciar una Fitxa nova. No substituir textos o seleccions en silenci; una migració de seleccions entre catàlegs queda pendent d'implementació.
- El JSON de la Fitxa no inclou el DOCX ni dades reals de seguiment fins que el professor les introdueixi al tràmit corresponent. No enviar el fitxer ni el seu contingut a cap servidor.

## Validacions mínimes

- Etapa, nivell, matèria i curs acadèmic coherents amb el catàleg i la versió curricular. En optatives pròpies, verificar matèria mare i durada fixa de quatre mesos; comprovar que les dates automàtiques de les SA quedin dins la planificació.
- IDs únics; referències de CE, criteris i sabers existents dins la còpia curricular, incloses les `competenciaIds` i `saberIds` de cada SA.
- Hores positives i enteres per SA; pesos d'avaluació amb suma 100; dates dins el curs i seqüència coherent.
- Camps desconeguts preservats quan sigui possible; migracions explícites per a versions futures; errors d'importació amb missatges entenedors.
- Prova d'anada i tornada: exportar, importar i generar el mateix Word sense pèrdua de dades ni canvi de seleccions.

## Recuperació exacta de la Fitxa

El bloc `fitxa` conserva la còpia completa del catàleg, els perfils de continguts, els continguts propis, les seleccions de criteris (també les de les CE desmarcades), els sabers desmarcats, la pantalla de l'assistent i les preferències d'avaluació. La còpia del catàleg es verifica amb SHA-256. Els IDs dels sabers depenen del text, no de la posició; les SA tenen UUID que es mantenen en reordenar-les.

En importar, les dades comunes d'`identificacio`, `curriculum` i `planificacio` prevalen sobre l'estat de pantalla, perquè una Programació futura pugui actualitzar-les. El bloc `fitxa` permet reconstruir la resta de l'edició. `programacio`, `seguiments` i els camps addicionals es conserven en tornar a exportar el mateix projecte. Un canvi d'etapa, nivell o matèria inicia un nou projecte en exportar i no arrossega la Programació ni els seguiments de la matèria anterior.

Es poden desar esborranys incomplets: hores encara buides es representen amb `null`. La descàrrega Word/ZIP de la Fitxa requereix passar-ne les validacions. Les relacions SA–CE es poden marcar al pas 4 i es conserven al JSON de la Fitxa; el motor de Programació utilitza les peces didàctiques preparades a la fase 2 per desenvolupar-les al Word.

Implementació: `THOSRedTAPE/fitxa-projecte.js` (format, validació, recuperació i ZIP) i `THOSRedTAPE/fitxa-projecte-ui.js` (controls d'usuari). La pàgina i aquests fitxers també tenen còpia a l'arrel per a les proves locals. Comprovació de dades sense navegador: `node provar-projecte.cjs`. S'han verificat 148 combinacions de matèria/curs i versions ESO/BATX, recuperació de SA pròpies, dates fixades, criteris desmarcats, textos i pesos personals, catàleg antic, errors d'importació, preservació dels altres tràmits i Word idèntic després de recuperar.
