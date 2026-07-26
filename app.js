
    // Storage Keys
    const STORAGE_KEY_Q = 'leetcode_questions_v4';
    const STORAGE_KEY_T = 'leetcode_topics_v4';

    // Default Data
    let topics = JSON.parse(localStorage.getItem(STORAGE_KEY_T)) || ["Arrays", "Recursion", "Strings", "LinkedList", "Trees", "DP"];
    let questions = JSON.parse(localStorage.getItem(STORAGE_KEY_Q)) || [
        { lcNum: "1", lcName: "Two Sum", topic: "Arrays", diff: "Easy", completed: false },
        { lcNum: "15", lcName: "3Sum", topic: "Arrays", diff: "Medium", completed: true },
        { lcNum: "51", lcName: "N-Queens", topic: "Recursion", diff: "Hard", completed: false }
    ];

    document.addEventListener("DOMContentLoaded", () => {
        populateTopicDropdowns();
        renderQuestions();
        checkReminderPermission();
    });

    // Populate Dropdowns for Topics
    function populateTopicDropdowns() {
        const inputSelect = document.getElementById("lc-topic");
        const filterSelect = document.getElementById("filter-topic");

        // Keep current selected topic filter
        const currentFilterVal = filterSelect.value;

        inputSelect.innerHTML = "";
        filterSelect.innerHTML = '<option value="All">All Topics</option>';

        topics.forEach(t => {
            inputSelect.innerHTML += `<option value="${t}">${t}</option>`;
            filterSelect.innerHTML += `<option value="${t}">${t}</option>`;
        });

        inputSelect.innerHTML += `<option value="__NEW__" style="color: var(--primary); font-weight: bold;">+ Add New Topic...</option>`;
        
        if(topics.includes(currentFilterVal)) {
            filterSelect.value = currentFilterVal;
        }
    }

    // Handle "Add New Topic" option dynamically
    function checkNewTopic(selectElement) {
        if (selectElement.value === "__NEW__") {
            const newTopic = prompt("Naya Topic/Category ka naam likhein (e.g. Graph, Greedy):");
            if (newTopic && newTopic.trim() !== "") {
                const cleanTopic = newTopic.trim();
                if (!topics.includes(cleanTopic)) {
                    topics.push(cleanTopic);
                    localStorage.setItem(STORAGE_KEY_T, JSON.stringify(topics));
                }
                populateTopicDropdowns();
                selectElement.value = cleanTopic;
            } else {
                selectElement.value = topics[0];
            }
        }
    }

    // Render Table / Cards Layout
    function renderQuestions() {
        const listContainer = document.getElementById("question-list");
        const selectedTopic = document.getElementById("filter-topic").value;
        const selectedDiff = document.getElementById("filter-diff").value;

        listContainer.innerHTML = "";

        // Filtering
        let filtered = questions.filter(q => {
            const matchTopic = (selectedTopic === "All" || q.topic === selectedTopic);
            const matchDiff = (selectedDiff === "All" || q.diff === selectedDiff);
            return matchTopic && matchDiff;
        });

        // Update Statistics
        updateStats();

        if (filtered.length === 0) {
            listContainer.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px;">Koi question nahi mila.</td></tr>`;
            return;
        }

        filtered.forEach((q, index) => {
            const originalIndex = questions.indexOf(q);
            const row = document.createElement("tr");

            row.innerHTML = `
                <td><strong>#${index + 1}</strong></td>
                <td>
                    <input type="checkbox" class="status-checkbox" 
                        ${q.completed ? "checked" : ""} 
                        onchange="toggleStatus(${originalIndex})">
                </td>
                <td style="font-weight: 600; color: var(--primary);">#${q.lcNum}</td>
                <td class="${q.completed ? "completed" : ""} mobile-title">${q.lcName}</td>
                <td><span class="topic-badge">${q.topic}</span></td>
                <td><span class="badge badge-${q.diff}">${q.diff}</span></td>
                <td>
                    <button class="delete-btn" onclick="deleteQuestion(${originalIndex})">Delete</button>
                </td>
            `;

            listContainer.appendChild(row);
        });

        localStorage.setItem(STORAGE_KEY_Q, JSON.stringify(questions));
    }

    // Stats Counter
    function updateStats() {
        let easy = questions.filter(q => q.diff === 'Easy' && q.completed).length;
        let medium = questions.filter(q => q.diff === 'Medium' && q.completed).length;
        let hard = questions.filter(q => q.diff === 'Hard' && q.completed).length;

        document.getElementById('count-easy').innerText = easy;
        document.getElementById('count-medium').innerText = medium;
        document.getElementById('count-hard').innerText = hard;
    }

    // Add New Question
    function addQuestion() {
        const lcNum = document.getElementById("lc-num").value.trim();
        const lcName = document.getElementById("lc-name").value.trim();
        const topic = document.getElementById("lc-topic").value;
        const diff = document.getElementById("lc-diff").value;

        if (!lcNum || !lcName) {
            alert("Kripya LeetCode No. aur Question Name dono bharein!");
            return;
        }

        questions.push({ lcNum, lcName, topic, diff, completed: false });
        renderQuestions();

        document.getElementById("lc-num").value = "";
        document.getElementById("lc-name").value = "";
    }

    function toggleStatus(index) {
        questions[index].completed = !questions[index].completed;
        renderQuestions();
    }

    function deleteQuestion(index) {
        questions.splice(index, 1);
        renderQuestions();
    }

    // Notifications API
    function checkReminderPermission() {
        if ("Notification" in window && Notification.permission === "granted") {
            document.getElementById("reminder-status").innerText = "Active 🔔";
            document.getElementById("reminder-status").style.color = "#10b981";
        }
    }

    function toggleReminder() {
        if (!("Notification" in window)) {
            alert("Aapka browser notifications support nahi karta.");
            return;
        }

        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                document.getElementById("reminder-status").innerText = "Active 🔔";
                document.getElementById("reminder-status").style.color = "#10b981";
                
                new Notification("LeetCode Tracker", {
                    body: "Daily Reminder Active: Aaj ek question karna hai! 🚀",
                    icon: "https://leetcode.com/favicon.ico"
                });
            }
        });
    }
