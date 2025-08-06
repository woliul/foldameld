const { ipcRenderer } = require('electron');
const selectFolderBtn = document.getElementById('select-folder-btn');
const tidyBtn = document.getElementById('tidy-btn');
const selectedPathDisplay = document.getElementById('selected-path-display');
const rulesContainer = document.getElementById('rules-container');
const addRuleBtn = document.getElementById('add-rule-btn');

let selectedFolderPath = null;
let rules = []; // This array will store your custom rules

function addRuleToUI() {
    const ruleDiv = document.createElement('div');
    ruleDiv.classList.add('rule');
    ruleDiv.innerHTML = `
        <p>Move files with extension</p>
        <input type="text" class="rule-extension" placeholder=".jpg">
        <p>to folder</p>
        <input type="text" class="rule-target" placeholder="Images">
        <button class="remove-rule-btn">Remove</button>
    `;
    rulesContainer.appendChild(ruleDiv);
}

addRuleBtn.addEventListener('click', addRuleToUI);

rulesContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-rule-btn')) {
        e.target.closest('.rule').remove();
    }
});

selectFolderBtn.addEventListener('click', async () => {
    const result = await ipcRenderer.invoke('dialog:openDirectory');
    if (result) {
        selectedFolderPath = result;
        selectedPathDisplay.textContent = `Selected: ${selectedFolderPath}`;
        tidyBtn.disabled = false;
    }
});

tidyBtn.addEventListener('click', () => {
    if (selectedFolderPath) {
        // Collect rules from UI
        const ruleElements = document.querySelectorAll('.rule');
        rules = Array.from(ruleElements).map(el => ({
            extension: el.querySelector('.rule-extension').value,
            target: el.querySelector('.rule-target').value
        })).filter(rule => rule.extension && rule.target);

        // Send both the folder path and the rules to the main process
        ipcRenderer.send('folder:tidy', selectedFolderPath, rules);
        selectedPathDisplay.textContent = 'Tidying up...';
        tidyBtn.disabled = true;
    }
});

ipcRenderer.on('folder:tidy:complete', (event, message) => {
    selectedPathDisplay.textContent = `Tidy operation complete! ${message}`;
    tidyBtn.disabled = false;
});