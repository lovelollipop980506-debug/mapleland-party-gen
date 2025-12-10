document.addEventListener('DOMContentLoaded', () => {
    // Load Data First
    loadData();

    // Tab 1 Init
    generateText();
    const inputs1 = document.querySelectorAll('#tab-1 input');
    inputs1.forEach(input => {
        input.addEventListener('input', generateText);
        input.addEventListener('change', generateText);
    });

    // Tab 2 Init
    generateGreeting(); // Initial gen
    const inputs2 = document.querySelectorAll('#tab-2 input');
    inputs2.forEach(input => {
        input.addEventListener('input', generateGreeting);
    });
});

function switchTab(tabId) {
    // Buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.tab-btn:nth-child(${tabId})`).classList.add('active');

    // Content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(`tab-${tabId}`).classList.add('active');
}

// === Data Storage ===
function saveData() {
    // Collect all data
    const data = {
        // Tab 1
        mapName: document.getElementById('map-name').value,
        partySize: document.getElementById('party-size').value,
        members: [],

        // Tab 2
        channel: document.getElementById('channel-name').value,
        location: document.getElementById('location-desc').value,
        nickname: document.getElementById('user-nickname').value,

        // Tab 3
        memos: []
    };

    // Members
    const rows = document.querySelectorAll('.member-row');
    rows.forEach(row => {
        data.members.push({
            isComplete: row.querySelector('.status-check').checked,
            spot: row.querySelector('.spot-input').value,
            level: row.querySelector('.level-input').value,
            job: row.querySelector('.job-input').value,
            fee: row.querySelector('.fee-input').value
        });
    });

    // Memos
    const memoInputs = document.querySelectorAll('.memo-input');
    memoInputs.forEach(input => {
        data.memos.push(input.value);
    });

    // Save
    localStorage.setItem('mapleGenData', JSON.stringify(data));

    // User Feedback with global button logic
    const btn = document.querySelector('.btn-save-header');
    const originalHTML = btn.innerHTML;

    btn.innerHTML = `<span class="icon">✅</span> 저장됨`;
    btn.style.color = '#4cd964';
    btn.style.borderColor = '#4cd964';

    setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.color = '';
        btn.style.borderColor = '';
    }, 1500);
}

function loadData() {
    const json = localStorage.getItem('mapleGenData');
    if (!json) return;

    try {
        const data = JSON.parse(json);

        // Tab 1
        if (data.mapName) document.getElementById('map-name').value = data.mapName;
        if (data.partySize) document.getElementById('party-size').value = data.partySize;

        if (data.members && Array.isArray(data.members)) {
            const rows = document.querySelectorAll('.member-row');
            data.members.forEach((mem, index) => {
                if (index < rows.length) {
                    const row = rows[index];
                    row.querySelector('.status-check').checked = mem.isComplete;
                    row.querySelector('.spot-input').value = mem.spot || "";
                    row.querySelector('.level-input').value = mem.level || "";
                    row.querySelector('.job-input').value = mem.job || "";
                    row.querySelector('.fee-input').value = mem.fee || "";
                }
            });
        }

        // Tab 2
        if (data.channel) document.getElementById('channel-name').value = data.channel;
        if (data.location) document.getElementById('location-desc').value = data.location;
        if (data.nickname) document.getElementById('user-nickname').value = data.nickname;

        // Tab 3
        if (data.memos && Array.isArray(data.memos)) {
            const memoInputs = document.querySelectorAll('.memo-input');
            data.memos.forEach((text, index) => {
                if (index < memoInputs.length) {
                    memoInputs[index].value = text;
                }
            });
        }

    } catch (e) {
        console.error("Failed to load data", e);
    }
}

// === Memo Copy Logic ===
function copyMemo(index) {
    const memoInputs = document.querySelectorAll('.memo-input');
    if (index >= memoInputs.length) return;

    const content = memoInputs[index].value;
    if (!content) return; // Don't copy empty

    navigator.clipboard.writeText(content).then(() => {
        // Find the specific button
        // Logic relies on HTML order: .memo-row contains .btn-copy-small
        const btns = document.querySelectorAll('.btn-copy-small');
        const btn = btns[index];

        const originalHTML = btn.innerHTML;
        btn.innerHTML = `✅`;
        btn.style.background = 'rgba(76, 217, 100, 0.3)';

        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.background = '';
        }, 1500);
    }).catch(err => {
        console.error('Failed to copy: ', err);
    });
}

// === Tab 1 Logic ===
function generateText() {
    const mapName = document.getElementById('map-name').value;
    const partySize = document.getElementById('party-size').value;

    // Header Part
    let header = `${mapName} ${partySize}인`;

    // Members
    const rows = document.querySelectorAll('.member-row');
    const spots = [];

    rows.forEach(row => {
        const isComplete = row.querySelector('.status-check').checked; // Green = checked = complete
        const spotName = row.querySelector('.spot-input').value;
        const level = row.querySelector('.level-input').value;
        const job = row.querySelector('.job-input').value;
        const fee = row.querySelector('.fee-input').value;

        // No space after emoji
        let spotText = "";

        if (isComplete) {
            spotText += `🟢${spotName}`;
            if (level || job) {
                spotText += `:`;
                if (level) spotText += `${level}`;
                if (job) spotText += `${job}`;
            }
            if (fee) {
                spotText += `(${fee})`;
            }
        } else {
            spotText += `🔴${spotName}:구인중`;
            if (fee) {
                spotText += `(${fee})`;
            }
        }
        spots.push(spotText);
    });

    // Layout
    let result = "";

    result += "```" + header;

    if (spots.length > 0) result += ` ${spots[0]}`;
    if (spots.length > 1) result += `${spots[1]}`;
    result += `\n`;

    // Subsequent Lines (Pairs)
    for (let i = 2; i < spots.length; i += 2) {
        result += `${spots[i]}`;
        if (i + 1 < spots.length) {
            result += `${spots[i + 1]}`;
        }
        result += `\n`;
    }

    result = result.trimEnd();
    result += "```";

    document.getElementById('preview-area').innerText = result;
}

// === Tab 2 Logic ===
function generateGreeting() {
    const channel = document.getElementById('channel-name').value;
    const location = document.getElementById('location-desc').value;
    const nickname = document.getElementById('user-nickname').value;

    let result = "";
    result += `안녕하세요! ▶ ${channel} ◀ 채널 입니다! 💗\n`;
    result += `📢 [${location}]\n\n`;
    result += `🔴빨채시 ${nickname} < 친추주세요\n\n`;
    result += `🙏들어오시면 인겜닉 남겨주세요🙏`;

    let finalResult = "```" + result.trim() + "```";

    document.getElementById('preview-area-2').innerText = finalResult;
}

function copyToClipboard(elementId) {
    const content = document.getElementById(elementId).innerText;

    navigator.clipboard.writeText(content).then(() => {
        let activeTab = document.querySelector('.tab-content.active');
        let btn = activeTab.querySelector('.btn-primary');

        if (!btn) return;

        const originalHTML = btn.innerHTML;
        btn.innerHTML = `<span class="icon">✅</span> 복사 완료!`;
        btn.style.background = 'linear-gradient(135deg, #4cd964 0%, #2ecc71 100%)';

        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.background = ''; // Revert
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy: ', err);
        alert('복사에 실패했습니다.');
    });
}
