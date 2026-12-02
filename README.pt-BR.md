<p align="center">
  <img src="docs/media/logo.png" alt="Logotipo do C3D Reader" width="160">
</p>

<h1 align="center">C3D Reader</h1>

<p align="center"><strong>Explore o movimento. Inspecione seus dados.</strong></p>

<p align="center"><a href="README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · Português · <a href="README.ru.md">Русский</a></p>

<p align="center">
  <a href="https://github.com/SourorangeChen/C3D_Reader/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/SourorangeChen/C3D_Reader?style=flat&label=stars&color=007ec6"></a>
  <a href="https://github.com/SourorangeChen/C3D_Reader/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/SourorangeChen/C3D_Reader?style=flat&label=version&color=007ec6"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/SourorangeChen/C3D_Reader?style=flat&label=license&color=007ec6"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20browser-e05d44?style=flat">
</p>

![Visão geral do C3D Reader: um espaço de trabalho local para movimento em C3D, com marcadores 3D, sinais e eventos sincronizados e exportação CSV em resolução completa](docs/media/overview.en.png)

Visualizador local de captura de movimento em C3D, inspirado no [Mokka](https://biomechanical-toolkit.github.io/mokka/) e feito para inspecionar gravações do Vicon, coletas de marcha e dados de biomecânica. Abra coletas, inspecione marcadores 3D e sinais sincronizados, navegue pelos eventos da marcha e exporte dados CSV em resolução completa. Há um aplicativo desktop para macOS e uma versão local para navegador. A interface está disponível em chinês simplificado e inglês.

[Baixar para macOS](https://github.com/SourorangeChen/C3D_Reader/releases/latest) · [Primeiros passos](#primeiros-passos) · [Desenvolvimento](#desenvolvimento-e-testes)

## Demonstração

Gravada na interface real usando apenas o exemplo sintético de caminhada gerado: reprodução 3D → vistas e rastros de marcadores → sinais sintéticos de força e EMG → navegação por eventos da marcha → exportação CSV → configurações de tema / idioma → redimensionamento de painéis.

O exemplo é gerado por `backend/demo.py`: uma figura de corpo inteiro baseada nas proporções corporais de um adulto e na temporização típica da marcha, com 39 marcadores no estilo Plug-in Gait, que fica em pé, começa a andar, percorre cerca de 5,5 m de piso e desacelera até parar, de modo que os gráficos de posição sobem em degraus em vez de se repetirem como uma onda periódica. Cada pé apoiado permanece onde tocou o solo, sem deslizar. A pelve sobe, oscila e gira sobre cada membro de apoio; os pés passam do contato inicial do calcanhar (heel strike) ao apoio plantar total, à elevação do calcanhar e à propulsão; os joelhos flexionam cerca de 60° no balanço; os braços balançam em oposição às pernas. Os dois lados não são simétricos: comprimento do passo, altura do pé em relação ao solo, balanço dos braços e cadência variam um pouco a cada passada, e a trajetória não é perfeitamente reta nem regular. Cada pé sustenta cerca de metade do peso corporal na postura em pé, e a carga e o EMG variam a cada passo. São 800 quadros a 100 Hz, com quatro canais analógicos a 1000 Hz. Movimento, forças, EMG, COM e eventos são dados ilustrativos gerados, não medições de nenhuma pessoa, e não têm significado clínico. As conexões 3D são auxílios visuais inferidos dos rótulos dos marcadores.

![Demonstração do C3D Reader mostrando reprodução 3D, seleção de canais, navegação por eventos e exportação CSV](docs/media/demo.gif)

[Assista à versão em MP4, mais nítida](https://github.com/SourorangeChen/C3D_Reader/raw/refs/heads/main/docs/media/demo.mp4). A demonstração usa a versão para navegador; o aplicativo desktop compartilha a mesma área de trabalho de dados. As mídias atuais contêm apenas o exemplo sintético, sem movimento de participantes, formas de onda medidas, vídeo original ou arquivos de coleta.

## Recursos

- Reprodução 3D de marcadores, órbita, panorâmica, zoom, vistas frontal / lateral / superior e alternância Z-up / Y-up.
- Seleção, visibilidade e rótulos de marcadores, além de rastros que mostram os 1,5 segundo anteriores do marcador selecionado.
- Conexões inferidas a partir de rótulos comuns do Plug-in Gait; ocultação opcional dos pontos de coordenadas do modelo Vicon.
- Gráficos XYZ, saídas do modelo como ângulos / forças / momentos / potências articulares e sinais analógicos, incluindo canais de EMG / IMU.
- Linha do tempo sincronizada, números de quadro originais, reprodução de 0,1× a 2×, repetição em loop, navegação por eventos e intervalos de observação.
- Marcação manual do contato inicial do calcanhar e da retirada dos dedos (toe off) esquerdos / direitos (teclas 1–4), salva em `<trial>.events.json` ao lado do C3D sem alterar a gravação, com exportação dos eventos em CSV.
- Vídeos locais e sequências numeradas de imagens junto com o Vicon, com correspondência automática de movimento no macOS, âncoras manuais, JSON de alinhamento do COM, bases de tempo por timestamp e busca por correlação em sinais de vídeo já existentes.
- Inspetor de parâmetros C3D com grupos, dimensões e valores brutos; contornos das plataformas de força na vista 3D.
- Por padrão, a exportação CSV inclui todos os pontos do arquivo atual, inclusive saídas do modelo e o COM de origem. Escolha COM / projeções no solo, um canal selecionado ou todos os canais analógicos, e a gravação completa ou o intervalo de quadros atual.
- Exportação CSV de uma pasta inteira, com todos os canais de pontos / modelo e analógicos em resolução completa, progresso, cancelamento e manifesto de falhas.
- Configurações de tema escuro / claro / do sistema e de idioma chinês / inglês, salvas automaticamente.
- Dicas de ferramenta: ao parar o cursor sobre um botão ou opção, aparecem o nome, a função e o atalho, e o motivo de um controle desativado estar indisponível. O foco pelo teclado também as exibe.
- **Auto trim** (corte automático): ignora os quadros do início e do fim em que faltam marcadores e reproduz apenas o trecho intermediário.
- Área 3D padrão maior e divisores arrastáveis para os dois painéis laterais e para a divisão entre 3D e sinais, com tamanhos memorizados.
- Parâmetros divididos do Vicon para rótulo, unidade, escala e offset em coletas com mais de 255 canais.
- Leitura mapeada em memória e blocos de transferência de 500 quadros para coletas de várias centenas de MB.
- Demonstração sintética de caminhada reprodutível, para experimentar o app sem precisar de uma gravação experimental.

## Primeiros passos

### Aplicativo desktop para macOS (recomendado)

Baixe `C3D-Reader-0.4.6-macOS-arm64.dmg` em [Releases](https://github.com/SourorangeChen/C3D_Reader/releases). Clique duas vezes na imagem de disco, arraste **C3D Reader.app** para o atalho **Applications** (Aplicativos) e abra o app pela pasta Aplicativos. Ejete a imagem de disco após a instalação. Também há um arquivo ZIP. A versão atual exige **Apple Silicon (M1 / M2 / M3 / M4 ou posterior) e macOS 14+**. Não há versão para Macs com processador Intel.

O aplicativo desktop inclui Python, o mecanismo de leitura, o Chromium e os recursos do frontend. Não é preciso instalar Python ou Node.js, conectar-se à internet nem iniciar um serviço web por conta própria.

- Solte um arquivo `.c3d` na janela do app para abri-lo. As gravações são lidas no próprio local, sem upload nem cópia.
- Clique em **打开 C3D (Open C3D)** ou pressione **⌘O** para selecionar um arquivo pela caixa de diálogo nativa do macOS.
- Abra arquivos pelo **Open With** (Abrir Com) do Finder, solte-os no ícone do Dock ou abra uma gravação antes de o app estar em execução. Se o app ainda não aparecer na lista, escolha **Open With → Other…** (Abrir Com → Outro…) e selecione C3D Reader.
- Clique em **打开文件夹 (Open folder)** ou pressione **⌘⇧O** para navegar por um diretório de gravações.
- Clique em **Settings** no canto inferior esquerdo ou pressione **⌘,** para escolher o tema e o idioma da interface.
- Arraste a borda direita do painel de arquivos, a borda esquerda do inspetor ou o divisor entre a vista 3D e os sinais. Clique duas vezes em um divisor para redefini-lo. Com o foco em um divisor, use as setas para redimensionar ou Enter para redefinir; em Settings é possível redefinir todo o layout.
- Clique em **Batch export CSV → Start export** e depois baixe o ZIP. Em arquivos grandes, o progresso por quadro da conversão de pontos / analógicos, o progresso do ZIP e o tempo decorrido são atualizados durante a tarefa. Se fechar ou recarregar a interface, reabra a caixa de diálogo para se reconectar à tarefa.
- Ao sair do app ou fechar sua última janela, o serviço local de leitura é encerrado automaticamente.

A versão atual tem **assinatura ad hoc; não foi assinada com Apple Developer ID nem notarizada**. Cópias compiladas localmente podem ser executadas diretamente, mas o Gatekeeper pode bloquear uma cópia baixada em outro Mac. Se você confia no projeto, confirme usando **Open Anyway** (Abrir Mesmo Assim) em **Privacy & Security** (Privacidade e Segurança) do macOS. Não desative as verificações de segurança do sistema.

![Aplicativo desktop do C3D Reader para macOS com o exemplo sintético de caminhada](docs/desktop.jpg)

### Executar a versão para navegador a partir do código-fonte

Requer **Python 3.9+** e **Node.js 22.12+ ou 24+** para a primeira compilação do frontend. A instalação das dependências exige conexão com a internet. Depois da compilação, as fontes, a interface e o processamento de dados rodam localmente, sem CDN.

```sh
git clone https://github.com/SourorangeChen/C3D_Reader.git
cd C3D_Reader
python3 run.py
```

Primeiro, crie o ambiente Conda `c3d-reader` conforme descrito na seção de desenvolvimento, mais abaixo. O inicializador usa esse ambiente, instala as dependências Python que faltarem, compila o frontend e abre [http://127.0.0.1:8000](http://127.0.0.1:8000). Clique em **打开文件夹 (Open folder)** e cole o caminho de uma pasta que contenha arquivos `.c3d`. No macOS, selecione uma pasta no Finder e pressione **⌥⌘C** para copiar o caminho.

Em um checkout do código-fonte no macOS, também é possível clicar duas vezes em `Start C3D Reader.command`. No Windows, execute `start.bat` após instalar Python e Node.js.

Outras opções do inicializador:

```sh
python3 run.py --data "/path/to/Vicon"
python3 run.py --port 8001 --no-browser
python3 run.py --rebuild
```

Pressione **Ctrl+C** no terminal em que o programa está rodando para encerrar o serviço. Por padrão, ele escuta apenas em `127.0.0.1`. Mantenha os discos externos conectados enquanto as gravações deles estiverem sendo lidas.

## Controles

| Ação                            | Método                                                                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Orbitar / panorâmica / zoom     | Arrastar com o botão esquerdo / arrastar com o botão direito / roda do mouse                                                                            |
| Selecionar um canal             | Use as abas de marcadores, modelo ou analógicos à esquerda, ou clique em um marcador 3D                                                                 |
| Reproduzir / pausar             | Espaço                                                                                                                                                  |
| Avançar quadro a quadro         | ← / →; segure Shift para pular 10 quadros                                                                                                               |
| Ir para os limites do intervalo | Home / End                                                                                                                                              |
| Ir para uma amostra             | Clique em um gráfico ou marcador de evento, ou digite um número de quadro original                                                                      |
| Marcar eventos da marcha        | 1 / 2 para contato inicial do calcanhar esquerdo / direito, 3 / 4 para retirada dos dedos esquerda / direita; pressione de novo para remover, ⌘Z para desfazer |
| Exportar o arquivo atual        | Clique em **Export CSV**; todos os pontos e a gravação completa vêm selecionados por padrão. Escolha o intervalo de quadros atual, se necessário        |

### Sincronizar vídeos e sequências de imagens (0.4.0 ou posterior)

1. Abra um arquivo C3D, clique em **Video sync** e importe um vídeo ou imagens numeradas de uma única gravação. Arrastar e soltar também funciona. MP4 / MOV / WebM dependem do suporte a codecs do navegador; imagens JPG / PNG / WebP / BMP são compatíveis.
2. Os nomes dos arquivos de imagem devem terminar com o número de quadro original, como `frame_000123.jpg`. Informe o FPS da gravação e selecione nomes de arquivo com base zero ou base um. Para taxa de quadros variável, importe um CSV `frame,video_pts_s`; sua coluna de quadros usa sempre quadros de origem com base zero. Imagens ausentes permanecem como lacunas.
3. **A partir da 0.4.1, o app para macOS reconhece automaticamente o movimento após a importação, faz a correspondência com o intervalo de observação atual do Vicon e aplica um offset confiável** (**Automatic alignment**). Imagens precisam antes de FPS ou PTS. O progresso aparece em **Determine lag from one trial** para vídeos e em **Automatic motion alignment** para imagens. Correspondências fracas ou ambíguas não são aplicadas; o app não considera por padrão que um offset zero esteja alinhado. Ajuste o intervalo de observação ou a posição do sujeito e tente de novo, ou mude para **Manual alignment**: posicione a linha do tempo no quadro do C3D, encontre o mesmo instante na mídia e clique em **Apply manual alignment**. Use **Adjust alignment** para alterá-lo depois. Reproduza, desacelere, repita em loop e avance quadro a quadro pelo trecho sobreposto com a linha do tempo existente.
4. Expanda **More alignment options** e clique em **Import result / time offset** para abrir **Time alignment**, que aceita offsets manuais, timestamps de gravação com fuso horário, resultados de alinhamento do COM e estimativa de atraso a partir de CSVs de sinais de vídeo já calculados. O COM usa `overall_lag_s` mais o `timestamp_only_start_s` da tentativa selecionada; se não houver atraso compartilhado, apenas as tentativas `accepted` contribuem com sua correção mediana.
5. **Save current alignment** baixa um JSON com informações da coleta/mídia, temporização e evidências da busca de sinais. A partir da 0.4.5, cada importação de vídeo no macOS determina o atraso apenas com a tentativa de referência e o intervalo de observação selecionados. As demais tentativas compartilham esse atraso diretamente, sem reconhecimento ou correspondência individual. Trocar de tentativa mantém a gravação e o atraso. Selecione outra tentativa e use **Recalculate lag using this trial** para substituir o atraso compartilhado; uma referência pouco confiável deixa todas as tentativas sem alinhamento. Tentativas capturadas separadamente reiniciam cada uma a sua numeração de quadros; por isso, o início da captura no `.xcp` ao lado de cada C3D é lido e o offset de cada tentativa é deslocado pela diferença. Quando um vídeo contém vários movimentos semelhantes e a correspondência da referência não é única, até duas outras tentativas são comparadas no ponto que cada candidato prevê, e um candidato só é aceito quando todas concordam claramente. Tentativas sem `.xcp` são tratadas como recortes de uma única captura contínua; quando só algumas não têm `.xcp`, essas ficam sem o atraso compartilhado. Após reiniciar o app, selecione a mídia original e as configurações de FPS / PTS das imagens antes de importar o JSON salvo.

A convenção é `video PTS = timestamp baseline + shared offset + relative C3D time`; offsets positivos selecionam quadros de vídeo posteriores. O tempo de apresentação do vídeo guia o Vicon sem pressupor FPS fixo. A correspondência automática usa observações locais do Apple Vision e um ajuste de projeção articular inspirado no COM para a sincronização auxiliar do visualizador, não para validação formal de COM/PCT. Ela precisa de canais de ombro/quadril/joelho/tornozelo e de um intervalo de observação de 2 a 60 segundos. Oclusão, ações repetitivas e várias pessoas em cena podem impedir uma correspondência confiável; a revisão visual continua necessária. Não há correção de deriva do relógio. O modo navegador mantém o alinhamento manual, por JSON do COM e por CSV. A mídia permanece local. Veja os [detalhes da sincronização](docs/media-sync.md). A 0.4.5 é a primeira versão publicada com sincronização de vídeo: os métodos manual, JSON do COM e CSV chegaram na 0.4.0, a correspondência automática de movimento no macOS na 0.4.1 e, a partir da 0.4.5, uma tentativa de referência determina o atraso que as demais compartilham. A versão 0.3.4 e anteriores não têm sincronização de vídeo.

### Exportar todos os pontos e o COM de um arquivo

Clique em **Export CSV** na área de trabalho principal. O padrão é **todos os pontos e a gravação completa**, então não é preciso exportar os marcadores um a um. Cada CSV de pontos tem uma linha por quadro e colunas de X / Y / Z / resíduo, com rótulos originais, unidades, números de quadro e tempo relativo. A busca de canais, os marcadores ocultos e a subamostragem dos gráficos não limitam a exportação.

**Export contents** também oferece **COM and floor projections only**, **Selected channel** e **All analog channels**. Em **Export range**, é possível mudar para o intervalo de quadros atual.

O COM é lido literalmente dos canais do C3D de origem chamados `CentreOfMass`, `CenterOfMass`, `COM` ou das variantes `Floor` correspondentes, admitindo prefixos de sujeito, diferenças entre maiúsculas e minúsculas, espaços e sublinhados. O COM 3D e sua projeção no solo permanecem separados; veja o [guia de referência do Vicon Plug-in Gait](https://help.vicon.com/download/attachments/406490967/Plug-in%20Gait%20Reference%20Guide.pdf) para as convenções de projeção. O leitor não recalcula o COM nem o substitui pela média de marcadores. A ausência de COM é informada explicitamente. Canais com nomes personalizados continuam incluídos em **All points** mesmo quando não são reconhecidos como COM.

### Estrutura do CSV em lote

A exportação inclui todos os arquivos `.c3d` / `.C3D` do diretório atual, independentemente da busca de arquivos, do canal selecionado ou do intervalo de quadros. Ela não percorre subpastas. Cada gravação bem-sucedida tem seu próprio diretório numerado no ZIP:

- `points.csv`: X / Y / Z / resíduo de todos os marcadores e saídas do modelo, com números de quadro originais e tempos relativos.
- `analog.csv`: todas as amostras de todos os canais analógicos; omitido em gravações sem canais analógicos.
- `manifest.json` na raiz: nomes dos arquivos de origem, intervalos de quadros, unidades dos canais, taxas de amostragem e arquivos com falha. Gravações inválidas ou ilegíveis não interrompem os demais arquivos.

Apenas um lote é executado por vez. CSVs e ZIPs temporários ficam no diretório temporário local. ZIPs concluídos são removidos após 30 minutos sem download, ao iniciar outro lote ou ao encerrar o app. O empacotamento exige espaço livre em disco para arquivos temporários. Os nomes de arquivo e rótulos de canais exportados mantêm os dados de origem; a exportação não anonimiza as gravações.

## Convenções de dados e escopo

- **O tempo é relativo ao primeiro quadro, começando em 0 segundo.** Os números de quadro mantêm a numeração de origem. Os eventos são convertidos do tempo de coleta do C3D para números de quadro originais. Os limites de intervalo são inclusivos tanto na interface quanto nas exportações CSV.
- As coordenadas dos pontos mantêm as unidades declaradas no arquivo. Somente o renderizador 3D converte `mm` / `cm` / `m` para metros da cena. As saídas do modelo usam seus respectivos parâmetros `ANGLE_UNITS`, `FORCE_UNITS` e afins.
- Os valores analógicos usam `(raw − OFFSET) × SCALE × GEN_SCALE`. Essa conversão também se aplica a arquivos em ponto flutuante.
- Marcadores ausentes são omitidos da vista 3D e interrompem as linhas dos gráficos. No CSV, as coordenadas ficam em branco e o resíduo é −1.
- Os gráficos usam subamostragem de exibição que preserva os extremos e o timestamp real de cada amostra exibida. As exportações CSV mantêm todas as amostras. As informações ao passar o cursor sobre o gráfico usam a amostra exibida mais próxima, mostrando separadamente o tempo do cursor e o tempo real da amostra de cada curva; amostras ausentes continuam ausentes.
- As conexões entre marcadores são auxílios visuais baseados em rótulos comuns, não um modelo esquelético ajustado. Por enquanto, as plataformas de força mostram apenas seus contornos; os canais brutos de força e momento podem ser inspecionados nos gráficos analógicos. **Os cálculos de COP / GRF não estão implementados.**
- Compatível com armazenamento em ponto flutuante e inteiro nos formatos Intel / IEEE little endian e MIPS big endian. Arquivos DEC / VAX geram um erro explícito de formato não suportado. A validação experimental local abrange arquivos Intel em ponto flutuante; testes de regressão sintéticos abrangem arquivos inteiros. O formato MIPS ainda não foi validado com gravações reais.
- Edição ou regravação de C3D, importação de modelos VSK / VST, fusão de coletas, processamento geral de sinais e interpretação clínica não estão incluídos. O objetivo é uma ferramenta extensível de leitura e inspeção; ainda não é um substituto completo do Mokka.

## Privacidade

Não há upload de gravações, telemetria nem análises remotas. A versão para navegador armazena sua pasta em `~/.config/c3d-reader/settings.json` e as preferências da interface no armazenamento local do navegador. No desktop, as configurações de pasta, as preferências da interface (`preferences.json`) e os logs de inicialização ficam em `~/Library/Application Support/c3d-reader/`; o macOS gerencia o histórico de arquivos recentes. Defina `C3D_READER_CONFIG_DIR` para mudar o diretório de configurações. Gravações experimentais não são copiadas para o repositório. O `.gitignore` padrão exclui gravações C3D, arquivos de calibração / modelo do Vicon, exportações CSV, configurações, artefatos de build e saídas de testes locais.

As estatísticas de validação publicadas e o exemplo integrado usam dados sintéticos gerados por `backend/demo.py`. Todas as capturas de tela, o GIF e o MP4 atuais do README usam o exemplo sintético; gravações de origem, vídeos e arquivos de calibração não são distribuídos. Por padrão, o gravador abre apenas o exemplo sintético integrado. Para mostrar uma gravação real, ela precisa ser indicada explicitamente; o gravador então a abre por meio de uma cópia renomeada, sem o nome do sujeito, e antes de cada captura verifica se a página não exibe o nome do arquivo original, o nome do sujeito nem o nome da pasta de origem. Antes da assinatura, os builds desktop removem registros de instalação de dependências e metadados de origem local e, em seguida, inspecionam arquivos, conteúdos compactados e módulos Python congelados em busca dos caminhos de código-fonte/home de quem compilou, formatos comuns de credenciais e arquivos não distribuíveis. Essa verificação não substitui a revisão manual de privacidade. Substituir os arquivos atuais não apaga mídias nem estatísticas de validação de commits anteriores do Git.

Use o serviço local apenas em um dispositivo próprio e confiável. Ele não tem autenticação multiusuário e não se destina a ser publicado na internet.

## Desenvolvimento e testes

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
pip install -r requirements-dev.txt
npm ci
python -m pytest -q
npm run build
npx playwright install chromium
npm test
```

Para desenvolvimento, execute o backend e o frontend em terminais separados:

```sh
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
npm run dev
```

Abra o endereço local exibido pelo Vite. O Vite encaminha `/api` para o serviço Python. Os testes de navegador usam configurações isoladas e a porta 8011, sem ler as configurações pessoais de pasta.

Estrutura do projeto: `backend/acquisition.py` trata os dados e o escalonamento do C3D, enquanto `backend/app.py` expõe a API local. `frontend/src/Viewer.tsx` implementa a cena Three.js, `SignalPlot.tsx` desenha os sinais e `App.tsx` coordena seleção, reprodução e intervalos. Veja [Arquitetura e validação](docs/architecture.md) e [Referências e atribuição](docs/references.md).

### Compilar o aplicativo desktop

Compile em um Mac com Apple Silicon que tenha Python, Node.js e as Xcode Command Line Tools instalados:

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
python -m pip install -r requirements-desktop.txt -r requirements-dev.txt
npm ci
npm run desktop:build
npm run test:desktop
C3D_TEST_APP="$PWD/release/mac-arm64/C3D Reader.app/Contents/MacOS/C3D Reader" npm run test:desktop
```

O app é gerado em `release/mac-arm64/C3D Reader.app`. O DMG, o ZIP e os checksums SHA-256 também ficam em `release/`. O frontend obtém caminhos nativos de arquivos pelo preload isolado do Electron, e o PyInstaller empacota o mecanismo Python. O endpoint de abertura de arquivos, exclusivo do desktop, usa um token privado gerado a cada inicialização, e o serviço se vincula a uma porta de loopback aleatória. Veja [Implementação e verificação do desktop](docs/desktop.md) para os limites do build e os resultados dos testes.

Dois testes de aceitação de alinhamento automático da suíte desktop são ignorados por padrão porque precisam de gravações reais mantidas fora do repositório. Para executá-los, defina caminhos locais: `C3D_SYNC_C3D` (um arquivo C3D) mais `C3D_SYNC_VIDEO` (um vídeo) ou `C3D_SYNC_IMAGES` (uma pasta de imagens numeradas).

## Licença

[MIT](LICENSE). Implementação independente; sem vínculo com os projetos Mokka ou Biomechanical ToolKit.
