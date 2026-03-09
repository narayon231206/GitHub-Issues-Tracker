let allIssues = [];


function handleLogin() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === 'admin' && pass === 'admin123') {
        document.getElementById('login-page').classList.add('hidden');
        document.getElementById('main-page').classList.remove('hidden');
        fetchIssues();
    } else {
        alert('Invalid Credentials!');
    }
}


async function fetchIssues() {
    showSpinner(true);
    try {
        const res = await fetch('https://phi-lab-server.vercel.app/api/v1/lab/issues');
        const data = await res.json();
        allIssues = data.data;
        displayIssues(allIssues);
    } catch (error) {
        console.error("Error fetching data:", error);
    } finally {
        showSpinner(false);
    }
}


function displayIssues(issues) {
    const container = document.getElementById('issue-container');
    const countText = document.getElementById('issue-count');
    container.innerHTML = '';
    countText.innerText = `${issues.length} Issues`;

    issues.forEach(issue => {

        const borderClass = issue.status === 'open' ? 'border-t-green-500' : 'border-t-purple-500';

        const card = document.createElement('div');
        card.className = `bg-white p-4 border rounded shadow-sm border-t-4 ${borderClass} cursor-pointer hover:shadow-md transition`;
        card.onclick = () => showDetails(issue.id);

        card.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <i class="fa-regular fa-circle-check text-xs text-gray-400"></i>
                <span class="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500 uppercase">${issue.priority}</span>
            </div>
            <h4 class="font-bold text-sm mb-1 truncate">${issue.title}</h4>
            <p class="text-xs text-gray-500 mb-4 line-clamp-2">${issue.description}</p>
            <div class="flex gap-2 mb-4">
                <span class="text-[10px] bg-red-50 text-red-500 px-2 py-0.5 rounded border border-red-100">● BUG</span>
                <span class="text-[10px] bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded border border-yellow-100">● HELP WANTED</span>
            </div>
            <div class="pt-3 border-t text-[10px] text-gray-400">
                #${issue.id} by ${issue.author} <br> ${new Date(issue.createdAt).toLocaleDateString()}
            </div>
        `;
        container.appendChild(card);
    });
}


function filterData(status) {

    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.className = 'tab-btn px-6 py-1 rounded hover:bg-gray-100');
    event.target.className = 'tab-btn px-6 py-1 rounded bg-[#4F16F0] text-white';

    if (status === 'all') {
        displayIssues(allIssues);
    } else {
        const filtered = allIssues.filter(item => item.status === status);
        displayIssues(filtered);
    }
}


async function handleSearch() {
    const text = document.getElementById('search-input').value;
    if (!text) return fetchIssues();

    showSpinner(true);
    const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${text}`);
    const data = await res.json();
    displayIssues(data.data);
    showSpinner(false);
}


async function showDetails(id) {
    const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
    const data = await res.json();
    const issue = data.data;

    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = `
        <h2 class="text-xl font-bold mb-2">${issue.title}</h2>
        <div class="flex gap-2 mb-4 text-xs">
            <span class="bg-green-600 text-white px-2 py-0.5 rounded-full">● Opened</span>
            <span class="text-gray-500">Opened by ${issue.author} • ${issue.createdAt}</span>
        </div>
        <hr class="mb-4">
        <p class="text-gray-700 text-sm mb-6">${issue.description}</p>
        <div class="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded text-sm">
            <div><p class="text-gray-500">Assignee:</p><p class="font-bold">${issue.author}</p></div>
            <div><p class="text-gray-500">Priority:</p><span class="bg-red-500 text-white px-2 py-0.5 rounded text-xs uppercase">${issue.priority}</span></div>
        </div>
    `;
    document.getElementById('issue-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('issue-modal').classList.add('hidden');
}

function showSpinner(show) {
    document.getElementById('spinner').style.display = show ? 'block' : 'none';
}

