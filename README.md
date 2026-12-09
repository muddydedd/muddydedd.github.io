# Mahdi Arab's portfolio

Extract the entire folder, then open **index.html** in a browser. Opening it from inside the ZIP may prevent the browser from finding its styles and scripts. No server or internet connection is required.

## How the files work together

1. The browser reads index.html for the sections and controls, then applies style.css.
2. The deferred scripts run in the order shown in the HTML head. profile.js and finance-data.js provide the content. The other scripts draw the wireframe, render notebook tabs, handle navigation, and populate the profile and CV.
3. Buttons with data-open-cv share one dialog. Both Connect and the CV use data-list="specializations" to load the same array. Keep those attributes if you move the controls.
4. Refresh the page after changing HTML, CSS or profile.js. Only notebook and CSV edits need the Python rebuild step below.

## Where to make changes

| File | Edit it to change |
| --- | --- |
| profile.js | Name, education, public profile URLs, tech stack and current study topics. |
| index.html | Section order, navigation, headings and the printable CV layout. |
| style.css | Colors, fonts, spacing, mobile layout, scroll effects and the print layout. Start with the variables under :root. |
| skill-icons.js | Offline artwork beside each technical skill. Add an icon here using its display name as the key. |
| profile-view.js | How the shared profile appears on the homepage and CV. |
| app.js | The rotating wireframe and the three AI lab experiments. |
| explorer.js | Search, scroll navigation, deep links and entrance animations. |
| finance.js | Notebook selection, saved outputs, charts, data paging and downloads. |
| projects/ | Editable notebooks, CSV datasets and optional project descriptions. |
| build_projects.py | Builds finance-data.js from projects/ using Python 3 and the standard library. |

The browser loads finance-data.js automatically. It is generated data, so edit the notebooks or CSVs in projects/ and rebuild it.

## Add a project yourself

1. Create a folder such as projects/factor-analysis/. Use lowercase letters, digits and hyphens.
2. Add one .ipynb notebook. To show results, run its cells in Jupyter and save the notebook before copying it.
3. Optionally add one CSV with headers. Each project can use a different CSV. To run a downloaded notebook yourself, keep its CSV beside it.
4. Optionally copy project.json from an existing project. Change the title, method, description, dataDescription and order fields. The order number determines where the notebook appears. Without this file, the title comes from the notebook filename.
5. From this folder, run **py -3 build_projects.py** on Windows or **python3 build_projects.py** on macOS/Linux. A successful run prints the project count. Refresh index.html.

The new notebook appears in the project menu, search and CV automatically. Normal saved text, tables and PNG outputs appear without a chart configuration. Existing finance projects also have a chart.json for their custom interactive canvas chart. You can omit that file in a new project.

## Update your CV and skills

Edit the quoted values in profile.js. The specializations array feeds both Connect and the CV. Add each skill to its category in technicalSkills. These five groups appear in the dedicated Skills section and CV. Add an icon in skill-icons.js if the skill is new. Put study topics in the separate studying array. An empty array hides its section. GitHub and LinkedIn become links when you enter their full HTTPS profile URLs. Refresh your browser after saving. These edits do not need a rebuild.

In **Connect**, click **View CV** beside GitHub and LinkedIn. The homepage also has a CV shortcut. Choose **Print / Save as PDF** to print the CV or save a PDF using the browser's print dialog. The CV includes education, populated skill and study lists, and the current project catalog. Edit the CV article in index.html when you want a different layout.

## Quick check after editing

Open the homepage, pause and resume the wireframe, search for a notebook, and try its Notebook, Output and Data tabs. Open the CV and check the print preview. If a page looks unstyled after moving it, make sure you moved the entire folder.

## Project slideshow

Projects open on Output. While the panel is on screen, it advances after 12 seconds of inactivity. Previous and Next move between outputs. Notebook and Data suspend automatic rotation. Use Pause slideshow to stay on an output. Reduced-motion preferences start the slideshow paused. Change idleMs in finance.js to adjust the delay.
