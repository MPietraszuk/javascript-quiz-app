JavaScript Quiz App

# JavaScript Quiz App# JavaScript Quiz App

![HTML](https://img.shields.io/badge/HTML-5-orange)
![CSS](https://img.shields.io/badge/CSS-3-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-yellow)
![Docker](https://img.shields.io/badge/Docker-Ready-blue)
![Deploy](https://img.shields.io/badge/Deploy-Render-success)

A fully client-side quiz application built with Vanilla JavaScript, featuring an Admin panel for creating quizzes, persistent storage via localStorage, real-time feedback, progress tracking, and automatic grading.

This project demonstrates core JavaScript fundamentals, clean architecture, and UI state management without frameworks.

✨ Features

Admin panel to create, edit, and delete quiz questions

Unlimited answer options per question

Persistent data storage using localStorage

Quiz progress tracking

Instant feedback on answers (correct / incorrect)

Final score calculation with percentage and letter grade

Color-coded grades (A–F)

Clean UI transitions between app states

Fully client-side (no backend required)

🧠 Architecture Overview

The app follows a modular MVC-inspired pattern:

**Quiz Controller**

Manages quiz data models

Handles scoring and grading logic

Interfaces with localStorage

**UI Controller**

Renders UI states (Landing, Admin, Quiz, Results)

Updates DOM elements

Handles visual feedback

**App Controller**

Wires user events to logic

Manages application flow

Controls Admin vs Quiz state

This separation keeps the codebase readable, scalable, and easy to reason about.

![alt text](javascript-quiz-app.png)
Landing Page

Description:
Users enter their name to start the quiz. An optional Admin Mode button allows quiz creators to manage questions.

![alt text](admin.png)
Admin Panel

Description:
Admins can add, edit, or delete quiz questions, define correct answers, and manage quiz results. Questions are saved persistently using localStorage.

![alt text](2025-12-28_15-00-05.png)
Quiz In Progress

Description:
Users receive instant feedback after selecting an answer. Progress is tracked visually throughout the quiz.

![alt text](grade.png)
Final Results & Grade

Description:
The final screen displays:

Raw score

Percentage

Letter grade (A–F)

Grade color changes automatically based on performance

🧪 **How to Use
Run Locally**

Clone or download the repository

Open index.html in your browser

No build tools or server required

Admin Mode

Click “Admin Mode” on the landing page

Or bootstrap admin mode automatically when no questions exist

Admin access is stored via localStorage (not secure, demo-only)

**Taking the Quiz**

Enter first and last name

Answer each question

View your score, percentage, and grade at the end

⚠️ **Important Notes**

This app uses client-side storage only

Admin mode is not secure and intended for demos / academic projects

Refreshing the page preserves questions and results

🚧 **Future Improvements**

Authentication & backend storage

Question categories and difficulty levels

Timed quizzes

Randomized question order

Improved mobile responsiveness

👨‍💻 **Author**

Mark Pietraszuk
🔗 markpietraszuk.com
