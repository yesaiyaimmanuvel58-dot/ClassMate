
/* ==================================
   CLASSMATE - STUDENT PLANNER
   MongoDB Backend Connected
================================== */

// LOGIN SECURITY
const token = localStorage.getItem("cmToken");

if (!token) {
    window.location.href = "auth.html";
} else {

    const API_BASE = "http://localhost:5000/api";

    // STUDENT DATA
    let subjects = [];
    let tasks = [];
    let schedules = [];
    let exams = [];
    let studentName = localStorage.getItem("cmStudentName") || "Student";

    // Save queue prevents overlapping database updates
    let saveQueue = Promise.resolve();

    // BACKEND SAVE
    function save(key, data) {
        // Keep a local backup/cache
        localStorage.setItem(key, JSON.stringify(data));

        saveQueue = saveQueue
            .then(async () => {
                const response = await fetch(`${API_BASE}/student-data`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        subjects,
                        tasks,
                        schedules,
                        exams,
                        studentName
                    })
                });

                if (response.status === 401) {
                    localStorage.removeItem("cmToken");
                    window.location.href = "auth.html";
                    throw new Error("Session expired. Please login again.");
                }

                if (!response.ok) {
                    throw new Error("Could not save data to server.");
                }

                return response.json();
            })
            .catch(error => {
                console.error("Save error:", error.message);
            });
    }


    // LOAD DATA FROM MONGODB
    async function loadStudentData() {
        try {
            const response = await fetch(`${API_BASE}/student-data`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.status === 401) {
                localStorage.removeItem("cmToken");
                window.location.href = "auth.html";
                return false;
            }

            if (!response.ok) {
                throw new Error("Unable to load student data.");
            }

            const data = await response.json();

            subjects = Array.isArray(data.subjects) ? data.subjects : [];
            tasks = Array.isArray(data.tasks) ? data.tasks : [];
            schedules = Array.isArray(data.schedules) ? data.schedules : [];
            exams = Array.isArray(data.exams) ? data.exams : [];

            studentName = data.studentName || localStorage.getItem("cmStudentName") || "Student";

            localStorage.setItem("cmSubjects", JSON.stringify(subjects));
            localStorage.setItem("cmTasks", JSON.stringify(tasks));
            localStorage.setItem("cmSchedules", JSON.stringify(schedules));
            localStorage.setItem("cmExams", JSON.stringify(exams));
            localStorage.setItem("cmStudentName", studentName);

            return true;

        } catch (error) {
            console.error("Loading error:", error.message);
            alert("Unable to connect to ClassMate server. Please check whether the backend is running.");
            return false;
        }
    }


    /* NAVIGATION */

    const pageDetails = {
        dashboard: ["Dashboard", "Welcome back! Let's make today productive."],
        subjects: ["My Subjects", "Organize your learning subjects."],
        tasks: ["My Tasks", "Manage your daily study activities."],
        schedule: ["Timetable", "Plan your study sessions."],
        exams: ["Exam Planner", "Prepare for your upcoming examinations."],
        progress: ["My Progress", "Track your learning achievements."],
        settings: ["Settings", "Personalize your experience."]
    };

    function showPage(page) {
        if (!pageDetails[page]) page = "dashboard";

        document.querySelectorAll(".page").forEach(section => {
            section.classList.toggle("active", section.id === page);
        });

        document.querySelectorAll(".nav-link[data-page]").forEach(link => {
            link.classList.toggle("active", link.dataset.page === page);
        });

        document.getElementById("pageTitle").textContent = pageDetails[page][0];
        document.getElementById("pageSubtitle").textContent = pageDetails[page][1];

        history.replaceState(null, "", "#" + page);

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    document.querySelectorAll(".nav-link[data-page]").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });

    function initializeNavigation() {
        const page = location.hash.replace("#", "");
        showPage(pageDetails[page] ? page : "dashboard");
    }


    /* STUDENT PROFILE */

    function updateProfile() {
        document.getElementById("profileName").textContent = studentName;

        document.getElementById("profileAvatar").textContent =
            studentName.charAt(0).toUpperCase();

        document.getElementById("studentName").value = studentName;
    }

    document.getElementById("settingsForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("studentName").value.trim();

        if (!name) return;

        studentName = name;
        localStorage.setItem("cmStudentName", studentName);

        save("cmStudentName", studentName);

        updateProfile();
        alert("Profile updated successfully!");
    });


    /* SUBJECT MANAGEMENT */

    const subjectIcons = ["📚", "💻", "📐", "📖", "🔬", "🎨"];

    function displaySubjects() {
        const list = document.getElementById("subjectList");
        list.innerHTML = "";

        if (!subjects.length) {
            list.innerHTML = '<div class="empty-state">No subjects added yet. Start by adding your first subject!</div>';
        }

        subjects.forEach((subject, index) => {
            const card = document.createElement("div");
            card.className = "subject-card";

            const icon = document.createElement("span");
            icon.className = "subject-icon";
            icon.textContent = subjectIcons[index % subjectIcons.length];

            const title = document.createElement("h3");
            title.textContent = subject;

            const description = document.createElement("p");
            description.textContent = "My Learning Subject";

            const remove = document.createElement("button");
            remove.className = "item-delete";
            remove.textContent = "Delete";

            remove.addEventListener("click", () => {
                subjects.splice(index, 1);
                save("cmSubjects", subjects);
                displaySubjects();
                updateDashboard();
            });

            card.append(icon, title, description, remove);
            list.appendChild(card);
        });
    }

    document.getElementById("subjectForm").addEventListener("submit", event => {
        event.preventDefault();

        const input = document.getElementById("subjectInput");
        const name = input.value.trim();

        if (!name) return;

        if (subjects.some(s => s.toLowerCase() === name.toLowerCase())) {
            alert("This subject already exists!");
            return;
        }

        subjects.push(name);
        save("cmSubjects", subjects);

        input.value = "";
        displaySubjects();
        updateDashboard();
    });


    /* TASK MANAGEMENT */

    function displayTasks() {
        const list = document.getElementById("taskList");
        const dashboardList = document.getElementById("dashboardTasks");

        list.innerHTML = "";
        dashboardList.innerHTML = "";

        document.getElementById("taskSummary").textContent =
            tasks.length + " Tasks";

        if (!tasks.length) {
            list.innerHTML = '<div class="empty-state">No tasks yet. Add your first study task!</div>';
            dashboardList.innerHTML = '<div class="empty-state">Your tasks will appear here.</div>';
            return;
        }

        tasks.forEach((task, index) => {
            const item = createTaskElement(task, index);
            list.appendChild(item);

            if (index < 4) {
                dashboardList.appendChild(
                    createTaskElement(task, index, false)
                );
            }
        });
    }

    function createTaskElement(task, index, showActions = true) {
        const item = document.createElement("div");
        item.className = "task-item" + (task.completed ? " done" : "");

        const name = document.createElement("span");
        name.className = "task-name";
        name.textContent = task.name;

        item.appendChild(name);

        if (showActions) {
            const actions = document.createElement("div");
            actions.className = "task-actions";

            const complete = document.createElement("button");
            complete.className = "complete-btn";
            complete.textContent = task.completed ? "Undo" : "Done";

            complete.addEventListener("click", () => {
                tasks[index].completed = !tasks[index].completed;
                save("cmTasks", tasks);
                displayTasks();
                updateDashboard();
            });

            const remove = document.createElement("button");
            remove.className = "delete-btn";
            remove.textContent = "Delete";

            remove.addEventListener("click", () => {
                tasks.splice(index, 1);
                save("cmTasks", tasks);
                displayTasks();
                updateDashboard();
            });

            actions.append(complete, remove);
            item.appendChild(actions);
        } else {
            const status = document.createElement("span");
            status.className = "section-tag";
            status.textContent = task.completed ? "Completed" : "Pending";
            item.appendChild(status);
        }

        return item;
    }

    document.getElementById("taskForm").addEventListener("submit", event => {
        event.preventDefault();

        const input = document.getElementById("taskInput");
        const name = input.value.trim();

        if (!name) return;

        tasks.push({
            name,
            completed: false
        });

        save("cmTasks", tasks);
        input.value = "";

        displayTasks();
        updateDashboard();
    });


    /* TIMETABLE MANAGEMENT */

    function displaySchedules() {
        const list = document.getElementById("scheduleList");
        const dashboardList = document.getElementById("dashboardSchedule");

        list.innerHTML = "";
        dashboardList.innerHTML = "";

        const sorted = schedules
            .map((item, index) => ({ ...item, originalIndex: index }))
            .sort((a, b) => a.time.localeCompare(b.time));

        if (!sorted.length) {
            list.innerHTML = '<div class="empty-state">No study sessions added yet.</div>';
            dashboardList.innerHTML = '<div class="empty-state">No upcoming sessions.</div>';
            return;
        }

        sorted.forEach((session, position) => {
            const item = createScheduleElement(session, true);
            list.appendChild(item);

            if (position < 3) {
                dashboardList.appendChild(createScheduleElement(session, false));
            }
        });
    }

    function createScheduleElement(session, showDelete) {
        const item = document.createElement("div");
        item.className = "schedule-item";

        const time = document.createElement("div");
        time.className = "schedule-time";
        time.textContent = new Date(
            "2000-01-01T" + session.time
        ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        const details = document.createElement("div");
        const title = document.createElement("h4");
        title.textContent = session.name;

        const subtitle = document.createElement("p");
        subtitle.textContent = "Study Session";

        details.append(title, subtitle);
        item.append(time, details);

        if (showDelete) {
            const remove = document.createElement("button");
            remove.className = "item-delete";
            remove.textContent = "Delete";

            remove.addEventListener("click", () => {
                schedules = schedules.filter(s => s.id !== session.id);
                save("cmSchedules", schedules);
                displaySchedules();
            });

            item.appendChild(remove);
        }

        return item;
    }

    document.getElementById("scheduleForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("scheduleSubject").value.trim();
        const time = document.getElementById("scheduleTime").value;

        if (!name || !time) return;

        schedules.push({
            id: Date.now(),
            name,
            time
        });

        save("cmSchedules", schedules);
        event.target.reset();
        displaySchedules();
    });


    /* EXAM PLANNER */

    function displayExams() {
        const list = document.getElementById("examList");
        list.innerHTML = "";

        const sorted = exams
            .map((exam, index) => ({ ...exam, originalIndex: index }))
            .sort((a, b) => a.date.localeCompare(b.date));

        if (!sorted.length) {
            list.innerHTML = '<div class="empty-state">No examinations added yet. Plan your first exam!</div>';
            return;
        }

        sorted.forEach(exam => {
            const item = document.createElement("div");
            item.className = "exam-item";

            const date = document.createElement("div");
            date.className = "exam-date";
            date.textContent = new Date(exam.date + "T00:00:00")
                .toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                });

            const details = document.createElement("div");
            const title = document.createElement("h4");
            title.textContent = exam.name;

            const subtitle = document.createElement("p");
            subtitle.textContent = "Examination";

            details.append(title, subtitle);

            const remove = document.createElement("button");
            remove.className = "item-delete";
            remove.textContent = "Delete";

            remove.addEventListener("click", () => {
                exams = exams.filter(e => e.id !== exam.id);
                save("cmExams", exams);
                displayExams();
                updateDashboard();
            });

            item.append(date, details, remove);
            list.appendChild(item);
        });
    }

    document.getElementById("examForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("examSubject").value.trim();
        const date = document.getElementById("examDate").value;

        if (!name || !date) return;

        if (date < new Date().toLocaleDateString("en-CA")) {
            alert("Please select today or a future date.");
            return;
        }

        exams.push({
            id: Date.now(),
            name,
            date
        });

        save("cmExams", exams);
        event.target.reset();
        displayExams();
        updateDashboard();
    });


    /* DASHBOARD AND PROGRESS */

    function updateDashboard() {
        const completed = tasks.filter(t => t.completed).length;
        const pending = tasks.length - completed;

        const percentage = tasks.length
            ? Math.round((completed / tasks.length) * 100)
            : 0;

        document.getElementById("totalSubjects").textContent = subjects.length;
        document.getElementById("pendingTasks").textContent = pending;

        const today = new Date().toLocaleDateString("en-CA");

        const upcomingExams = exams.filter(e => e.date >= today).length;
        document.getElementById("totalExams").textContent = upcomingExams;

        document.getElementById("completionRate").textContent = percentage + "%";
        document.getElementById("dashboardProgress").textContent = percentage + "%";

        document.getElementById("dashboardCircle").style.background =
            `conic-gradient(#6259dc ${percentage * 3.6}deg, #eeeeF5 0deg)`;

        document.getElementById("progressMessage").textContent =
            percentage === 100 && tasks.length
                ? "Amazing! All your tasks are completed!"
                : "Keep going! Every completed task counts.";

        document.getElementById("progressTotal").textContent = tasks.length;
        document.getElementById("progressCompleted").textContent = completed;
        document.getElementById("progressPending").textContent = pending;

        document.getElementById("progressBar").style.width = percentage + "%";
        document.getElementById("progressText").textContent =
            percentage + "% Completed";

        displayTasks();
        displaySchedules();
        displayExams();
    }


    /* INITIALIZE */

    function initializeApp() {
        updateProfile();
        displaySubjects();
        updateDashboard();
        initializeNavigation();
    }

    // Load database data before displaying dashboard
    async function startApp() {
        const loaded = await loadStudentData();

        if (loaded) {
            initializeApp();
        }
    }

    startApp();

}
    // LOGOUT
    document.getElementById("logoutButton").addEventListener("click", () => {
        const confirmLogout = confirm("Are you sure you want to logout?");

        if (confirmLogout) {
            localStorage.removeItem("cmToken");
            localStorage.removeItem("cmStudentName");

            window.location.href = "auth.html";
        }
    });

