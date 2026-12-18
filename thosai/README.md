# THOSAI · Intel·ligència artificial

[Obre el laboratori](https://tecno-apps.cat/thosai/) · [Tecno-Apps](https://tecno-apps.cat/)

Sis laboratoris en català per experimentar amb l’aprenentatge automàtic sense programar. El primer s’obre en mode **Aprèn**. El mode **Experimenta** del primer laboratori i el mode **Bàsic** dels altres cinc ofereixen en conjunt 26 passos amb preguntes i respostes raonades. El mode **Avançat** permet modificar més paràmetres.

## Aprèn · Poma o pera?

Proposta de 14 passos amb dades fictícies. La balança i el regle permeten descobrir per què dues fruites que pesen 160 g poden ser diferents. L’alumnat posa nom a un exemple i situa les mesures al gràfic abans de veure el conjunt de dades.

El model de regressió logística s’entrena amb 12 exemples i classifica una fruita misteriosa. L’alumnat contrasta les prediccions amb cinc fruites reservades per a la prova. Les fruites de l’examen no intervenen en l’entrenament.

Per veure l’efecte d’una etiqueta incorrecta, l’activitat altera tres etiquetes de l’entrenament i repeteix la prova. Per què el model pot reconèixer una pera que abans confonia i alhora obtenir menys encerts en total? La taula compara les respostes una per una.

La pista es pot consultar en qualsevol moment. El disquet permet desar el progrés en un fitxer JSON independent del mapa lliure. Es pot passar d’**Aprèn** a **Experimenta** i tornar al mateix pas durant la sessió.

## Experimenta · Classificació de dades

1. Obre **Experimenta**. L’exemple de les llunes ja està entrenat. Tria un lloc del mapa i prediu el color abans de tocar-lo.
2. Compara els punts plens, que han servit per entrenar, amb els cercles buits, que serveixen per avaluar. Al tercer pas, una creu assenyala els errors de validació.
3. Anota els encerts. Augmenta les etiquetes equivocades al 30 % i prem **Entrena**. Com han canviat els dos percentatges?
4. Prem **Ho he entès?** a cada pas per comprovar el raonament.

## Laboratoris

| Laboratori | Experiment | Mètode |
| --- | --- | --- |
| Classificació de dades | Separar punts de colors | Regressió logística, veïns més propers i xarxa neuronal |
| Xarxes neuronals | Canviar capes, neurones i pesos | Retropropagació i descens del gradient amb moment |
| Reconeixement d’imatges | Descobrir si el color pesa més que la forma | Comparació amb patrons mitjans de color per zones |
| Predicció i regressió | Estimar el consum de calefacció | Mínims quadrats amb recta o paràbola |
| Aprenentatge per reforç | Guiar un robot fins a la bandera | Q-learning tabular |
| IA generativa | Explorar com influeixen el context i la temperatura | Model de n-grames amb recompte de continuacions |

## Ús i privacitat

Cada laboratori conserva el seu estat mentre la pàgina està oberta. El disquet desa el laboratori actiu en un fitxer JSON. La carpeta permet recuperar-lo. Desa la feina abans de recarregar o sortir.

Els càlculs es fan al navegador. No calen comptes ni claus d’API. La càmera és opcional i requereix permís del navegador. El fitxer desat pot contenir les imatges reduïdes. Evita fotografiar persones i revisa el contingut abans de compartir-lo.

## Integració

Aplicació estàtica sense compilació. El punt d’entrada és `thosai/index.html`. La portada del lloc utilitza `thosai/thosai-card.svg` i el favicon compartit és a l’arrel.
