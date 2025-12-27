document.addEventListener('DOMContentLoaded', () => {
    const studentList = document.getElementById('student-list');
    const modal = document.getElementById('student-modal');
    const addBtn = document.getElementById('add-student-btn');
    const closeBtn = document.querySelector('.close-btn');
    const studentForm = document.getElementById('student-form');
    const modalTitle = document.getElementById('modal-title');
    const studentIdInput = document.getElementById('student-id');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const courseInput = document.getElementById('course');

    // Fetch and display students
    fetchStudents();

    function fetchStudents() {
        fetch('/api/students')
            .then(response => response.json())
            .then(data => {
                studentList.innerHTML = '';
                data.forEach(student => {
                    const card = document.createElement('div');
                    card.className = 'student-card';
                    card.innerHTML = `
                        <h3>${student.name}</h3>
                        <p><strong>Email:</strong> ${student.email}</p>
                        <p><strong>Course:</strong> ${student.course}</p>
                        <div class="card-actions">
                            <button class="btn secondary" onclick="editStudent(${student.id}, '${student.name}', '${student.email}', '${student.course}')">Edit</button>
                            <button class="btn danger" onclick="deleteStudent(${student.id})">Delete</button>
                        </div>
                    `;
                    studentList.appendChild(card);
                });
            })
            .catch(error => console.error('Error fetching students:', error));
    }

    // Add Student Modal
    addBtn.onclick = () => {
        modalTitle.textContent = 'Add Student';
        studentForm.reset();
        studentIdInput.value = '';
        modal.classList.remove('hidden');
    };

    closeBtn.onclick = () => {
        modal.classList.add('hidden');
    };

    window.onclick = (event) => {
        if (event.target === modal) {
            modal.classList.add('hidden');
        }
    };

    // Form Submit (Add/Edit)
    studentForm.onsubmit = (e) => {
        e.preventDefault();
        const id = studentIdInput.value;
        const name = nameInput.value;
        const email = emailInput.value;
        const course = courseInput.value;

        const url = id ? `/api/students/${id}` : '/api/students';
        const method = id ? 'PUT' : 'POST';

        fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, course })
        })
            .then(response => response.json())
            .then(data => {
                if (data.error) {
                    alert(data.error);
                } else {
                    modal.classList.add('hidden');
                    fetchStudents();
                }
            })
            .catch(error => console.error('Error saving student:', error));
    };

    // Expose functions to global scope for onclick handlers
    window.editStudent = (id, name, email, course) => {
        modalTitle.textContent = 'Edit Student';
        studentIdInput.value = id;
        nameInput.value = name;
        emailInput.value = email;
        courseInput.value = course;
        modal.classList.remove('hidden');
    };

    window.deleteStudent = (id) => {
        if (confirm('Are you sure you want to delete this student?')) {
            fetch(`/api/students/${id}`, {
                method: 'DELETE'
            })
                .then(response => response.json())
                .then(data => {
                    if (data.error) {
                        alert(data.error);
                    } else {
                        fetchStudents();
                    }
                })
                .catch(error => console.error('Error deleting student:', error));
        }
    };
});
