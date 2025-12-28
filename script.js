/*******************************
 ********* QUIZ CONTROLLER ******
 *******************************/
var quizController = (function () {
  // ----- Models -----
  function Question(id, questionText, options, correctAnswer) {
    this.id = id;
    this.questionText = questionText;
    this.options = options;
    this.correctAnswer = correctAnswer;
  }

  function Person(id, firstname, lastname, score) {
    this.id = id;
    this.firstname = firstname;
    this.lastname = lastname;
    this.score = score;
  }

  // ----- Storage Helpers -----
  var questionLocalStorage = {
    setQuestionCollection: function (newCollection) {
      localStorage.setItem("questionCollection", JSON.stringify(newCollection));
    },
    getQuestionCollection: function () {
      return JSON.parse(localStorage.getItem("questionCollection"));
    },
    removeQuestionCollection: function () {
      localStorage.removeItem("questionCollection");
    },
  };

  var personLocalStorage = {
    setPersonData: function (newPersonData) {
      localStorage.setItem("personData", JSON.stringify(newPersonData));
    },
    getPersonData: function () {
      return JSON.parse(localStorage.getItem("personData"));
    },
    removePersonData: function () {
      localStorage.removeItem("personData");
    },
  };

  // Initialize storage defaults
  if (questionLocalStorage.getQuestionCollection() === null) {
    questionLocalStorage.setQuestionCollection([]);
  }
  if (personLocalStorage.getPersonData() === null) {
    personLocalStorage.setPersonData([]);
  }

  // ----- Quiz State -----
  var quizProgress = { questionIndex: 0 };

  var currPersonData = {
    fullname: [],
    score: 0,
  };

  // ----- Admin Session Flag -----
  // NOTE: This is NOT secure authentication; it's a simple local flag for your school project.
  var adminSession = {
    set: function (val) {
      localStorage.setItem("isAdmin", val ? "true" : "false");
    },
    get: function () {
      return localStorage.getItem("isAdmin") === "true";
    },
    clear: function () {
      localStorage.removeItem("isAdmin");
    },
  };

  return {
    getQuizProgress: quizProgress,
    getQuestionLocalStorage: questionLocalStorage,
    getPersonLocalStorage: personLocalStorage,
    getCurrPersonData: currPersonData,
    getAdminSession: adminSession,

    resetQuizProgress: function () {
      quizProgress.questionIndex = 0;
    },

    resetCurrentPerson: function () {
      currPersonData.fullname = [];
      currPersonData.score = 0;
    },

    addQuestionOnLocalStorage: function (newQuestText, opts) {
      var optionsArr = [];
      var corrAns = "";
      var isChecked = false;

      // Ensure storage exists
      if (questionLocalStorage.getQuestionCollection() === null) {
        questionLocalStorage.setQuestionCollection([]);
      }

      for (var i = 0; i < opts.length; i++) {
        var val = (opts[i].value || "").trim();
        if (val !== "") optionsArr.push(val);

        if (opts[i].previousElementSibling.checked && val !== "") {
          corrAns = val;
          isChecked = true;
        }
      }

      var list = questionLocalStorage.getQuestionCollection();
      var questionId = list.length > 0 ? list[list.length - 1].id + 1 : 0;

      var qText = (newQuestText.value || "").trim();

      if (qText === "") {
        alert("Please, Insert Question");
        return false;
      }

      if (optionsArr.length < 2) {
        alert("You must insert at least two options");
        return false;
      }

      if (!isChecked || !corrAns) {
        alert(
          "You missed to check correct answer, or you checked answer without value"
        );
        return false;
      }

      var newQuestion = new Question(questionId, qText, optionsArr, corrAns);
      list.push(newQuestion);
      questionLocalStorage.setQuestionCollection(list);

      // Clear inputs
      newQuestText.value = "";
      for (var x = 0; x < opts.length; x++) {
        opts[x].value = "";
        opts[x].previousElementSibling.checked = false;
      }

      return true;
    },

    checkAnswer: function (ansText) {
      var list = questionLocalStorage.getQuestionCollection() || [];
      var current = list[quizProgress.questionIndex];
      if (!current) return false;

      if (current.correctAnswer === ansText) {
        currPersonData.score++;
        return true;
      }
      return false;
    },

    isFinished: function () {
      var list = questionLocalStorage.getQuestionCollection() || [];
      return quizProgress.questionIndex + 1 >= list.length;
    },

    addPerson: function () {
      var people = personLocalStorage.getPersonData() || [];
      var personId = people.length > 0 ? people[people.length - 1].id + 1 : 0;

      var newPerson = new Person(
        personId,
        currPersonData.fullname[0] || "",
        currPersonData.fullname[1] || "",
        currPersonData.score || 0
      );

      people.push(newPerson);
      personLocalStorage.setPersonData(people);
    },
  };
})();

/*******************************
 ********** UI CONTROLLER *******
 *******************************/
var UIController = (function () {
  var domItems = {
    // Admin
    adminPanelSection: document.querySelector(".admin-panel-container"),
    questInsertBtn: document.getElementById("question-insert-btn"),
    newQuestionText: document.getElementById("new-question-text"),
    adminOptionsContainer: document.querySelector(".admin-options-container"),
    insertedQuestsWrapper: document.querySelector(
      ".inserted-questions-wrapper"
    ),
    questUpdateBtn: document.getElementById("question-update-btn"),
    questDeleteBtn: document.getElementById("question-delete-btn"),
    questsClearBtn: document.getElementById("questions-clear-btn"),
    resultsListWrapper: document.querySelector(".results-list-wrapper"),
    clearResultsBtn: document.getElementById("results-clear-btn"),
    adminLogoutBtn: document.getElementById("admin-logout-btn"),

    // Quiz
    quizSection: document.querySelector(".quiz-container"),
    askedQuestText: document.getElementById("asked-question-text"),
    quizoptionsWrapper: document.querySelector(".quiz-options-wrapper"),
    progressBar: document.querySelector("progress"),
    progressPar: document.getElementById("progress"),
    instAnsContainer: document.querySelector(".instant-answer-container"),
    instAnsText: document.getElementById("instant-answer-text"),
    instAnsDiv: document.getElementById("instant-answer-wrapper"),
    emotionIcon: document.getElementById("emotion"),
    nextQuestbtn: document.getElementById("next-question-btn"),

    // Landing
    landPageSection: document.querySelector(".landing-page-container"),
    startQuizBtn: document.getElementById("start-quiz-btn"),
    firstNameInput: document.getElementById("firstname"),
    lastNameInput: document.getElementById("lastname"),

    // Final
    finalResultSection: document.querySelector(".final-result-container"),
    finalScoreText: document.getElementById("final-score-text"),
    finalLogoutBtn: document.getElementById("final-logout-btn"),

    // Optional grade elements (if you added them)
    finalScoreName: document.getElementById("final-score-name"),
    finalScoreRaw: document.getElementById("final-score-raw"),
    finalScorePercent: document.getElementById("final-score-percent"),
    finalScoreGrade: document.getElementById("final-score-grade"),
  };

  function showOnly(sectionToShow) {
    var sections = [
      domItems.landPageSection,
      domItems.adminPanelSection,
      domItems.quizSection,
      domItems.finalResultSection,
    ];

    for (var i = 0; i < sections.length; i++) {
      if (!sections[i]) continue;
      sections[i].style.display =
        sections[i] === sectionToShow ? "block" : "none";
    }
  }

  function clearInputs() {
    if (domItems.firstNameInput) domItems.firstNameInput.value = "";
    if (domItems.lastNameInput) domItems.lastNameInput.value = "";
  }

  return {
    getDomItems: domItems,

    showLanding: function () {
      showOnly(domItems.landPageSection);
    },
    showAdmin: function () {
      showOnly(domItems.adminPanelSection);
    },
    showQuiz: function () {
      showOnly(domItems.quizSection);
    },
    showFinal: function () {
      showOnly(domItems.finalResultSection);
    },

    addInputsDynamically: function () {
      if (!domItems.adminOptionsContainer) return;

      var addInput = function () {
        var z =
          domItems.adminOptionsContainer.querySelectorAll(
            ".admin-option"
          ).length;

        var inputHTML =
          '<div class="admin-option-wrapper">' +
          '<input type="radio" class="admin-option-' +
          z +
          '" name="answer" value="' +
          z +
          '">' +
          '<input type="text" class="admin-option admin-option-' +
          z +
          '" value="">' +
          "</div>";

        domItems.adminOptionsContainer.insertAdjacentHTML(
          "beforeend",
          inputHTML
        );

        // Only the LAST input should trigger adding a new one
        var allOptionInputs = domItems.adminOptionsContainer.querySelectorAll(
          ".admin-option-wrapper input[type='text']"
        );

        for (var i = 0; i < allOptionInputs.length; i++) {
          allOptionInputs[i].removeEventListener("focus", addInput);
        }

        allOptionInputs[allOptionInputs.length - 1].addEventListener(
          "focus",
          addInput
        );
      };

      // Attach to existing last input
      var lastText = domItems.adminOptionsContainer.querySelector(
        ".admin-option-wrapper:last-child input[type='text']"
      );
      if (lastText) lastText.addEventListener("focus", addInput);
    },

    createQuestionList: function (questionStorage) {
      if (!domItems.insertedQuestsWrapper) return;

      var list = questionStorage.getQuestionCollection() || [];
      domItems.insertedQuestsWrapper.innerHTML = "";

      for (var i = 0; i < list.length; i++) {
        var questHTML =
          "<p><span>" +
          (i + 1) +
          ". " +
          list[i].questionText +
          '</span><button id="question-' +
          list[i].id +
          '">Edit</button></p>';

        domItems.insertedQuestsWrapper.insertAdjacentHTML(
          "afterbegin",
          questHTML
        );
      }
    },

    editQuestList: function (
      event,
      storageQuestList,
      addInpsDynFn,
      updateQuestListFn
    ) {
      if (!event.target || !event.target.id) return;
      if (!event.target.id.startsWith("question-")) return;

      var getId = parseInt(event.target.id.split("-")[1], 10);
      var getStorageQuestList = storageQuestList.getQuestionCollection() || [];

      var foundItem = null;
      var placeInArr = -1;

      for (var i = 0; i < getStorageQuestList.length; i++) {
        if (getStorageQuestList[i].id === getId) {
          foundItem = getStorageQuestList[i];
          placeInArr = i;
          break;
        }
      }
      if (!foundItem) return;

      domItems.newQuestionText.value = foundItem.questionText;

      // Rebuild options UI
      domItems.adminOptionsContainer.innerHTML = "";
      var optionHTML = "";

      for (var x = 0; x < foundItem.options.length; x++) {
        optionHTML +=
          '<div class="admin-option-wrapper">' +
          '<input type="radio" class="admin-option-' +
          x +
          '" name="answer" value="' +
          x +
          '">' +
          '<input type="text" class="admin-option admin-option-' +
          x +
          '" value="' +
          foundItem.options[x].replace(/"/g, "&quot;") +
          '">' +
          "</div>";
      }

      domItems.adminOptionsContainer.innerHTML = optionHTML;

      // Show edit controls
      domItems.questDeleteBtn.style.visibility = "visible";
      domItems.questUpdateBtn.style.visibility = "visible";
      domItems.questInsertBtn.style.visibility = "hidden";
      domItems.questsClearBtn.style.pointerEvents = "none";

      addInpsDynFn();

      var backDefaultView = function () {
        domItems.newQuestionText.value = "";

        var updatedOptions = document.querySelectorAll(".admin-option");
        for (var i = 0; i < updatedOptions.length; i++) {
          updatedOptions[i].value = "";
          updatedOptions[i].previousElementSibling.checked = false;
        }

        domItems.questDeleteBtn.style.visibility = "hidden";
        domItems.questUpdateBtn.style.visibility = "hidden";
        domItems.questInsertBtn.style.visibility = "visible";
        domItems.questsClearBtn.style.pointerEvents = "";

        updateQuestListFn(storageQuestList);
      };

      domItems.questUpdateBtn.onclick = function () {
        var optionEls = document.querySelectorAll(".admin-option");
        var newOptions = [];
        var correct = "";

        foundItem.questionText = (domItems.newQuestionText.value || "").trim();
        foundItem.correctAnswer = "";

        for (var i = 0; i < optionEls.length; i++) {
          var v = (optionEls[i].value || "").trim();
          if (v !== "") {
            newOptions.push(v);
            if (optionEls[i].previousElementSibling.checked) {
              correct = v;
            }
          }
        }

        foundItem.options = newOptions;
        foundItem.correctAnswer = correct;

        if (!foundItem.questionText) return alert("Please, insert question");
        if (foundItem.options.length < 2)
          return alert("You must insert at least two options");
        if (!foundItem.correctAnswer)
          return alert(
            "You missed to check correct answer, or you checked answer without value"
          );

        getStorageQuestList.splice(placeInArr, 1, foundItem);
        storageQuestList.setQuestionCollection(getStorageQuestList);
        backDefaultView();
      };

      domItems.questDeleteBtn.onclick = function () {
        getStorageQuestList.splice(placeInArr, 1);
        storageQuestList.setQuestionCollection(getStorageQuestList);
        backDefaultView();
      };
    },

    clearQuestList: function (storageQuestList) {
      var list = storageQuestList.getQuestionCollection();
      if (!list || list.length === 0) return;

      var conf = confirm("Warning! You will lose entire question list");
      if (!conf) return;

      storageQuestList.removeQuestionCollection();
      domItems.insertedQuestsWrapper.innerHTML = "";
    },

    displayQuestion: function (storageQuestList, progress) {
      var list = storageQuestList.getQuestionCollection() || [];
      var characterArr = ["A", "B", "C", "D", "E", "F"];
      if (list.length === 0) return;

      var current = list[progress.questionIndex];
      if (!current) return;

      domItems.askedQuestText.textContent = current.questionText;
      domItems.quizoptionsWrapper.innerHTML = "";

      for (var i = 0; i < current.options.length; i++) {
        var newOptionHTML =
          '<div class="choice-' +
          i +
          '"><span class="choice-' +
          i +
          '">' +
          characterArr[i] +
          '</span><p class="choice-' +
          i +
          '">' +
          current.options[i] +
          "</p></div>";

        domItems.quizoptionsWrapper.insertAdjacentHTML(
          "beforeend",
          newOptionHTML
        );
      }
    },

    displayProgress: function (storageQuestList, progress) {
      var list = storageQuestList.getQuestionCollection() || [];
      if (!domItems.progressBar || !domItems.progressPar) return;

      domItems.progressBar.max = list.length || 1;
      domItems.progressBar.value = Math.min(
        progress.questionIndex + 1,
        list.length || 1
      );

      domItems.progressPar.textContent =
        Math.min(progress.questionIndex + 1, list.length) + "/" + list.length;
    },

    newDesign: function (ansResult, selectedAnswerP) {
      var index = ansResult ? 1 : 0;

      var twoOptions = {
        instAnswerText: ["This is a wrong answer", "This is a correct answer"],
        instAnswerClass: ["red", "green"],
        emotionType: ["images/sad.png", "images/happy.png"],
        optionSpanBg: ["rgba(200, 0, 0, .7)", "rgba(0, 250, 0, .2)"],
      };

      domItems.quizoptionsWrapper.style.cssText =
        "opacity: 0.6; pointer-events: none;";
      domItems.instAnsContainer.style.opacity = "1";

      domItems.instAnsText.textContent = twoOptions.instAnswerText[index];
      domItems.instAnsDiv.className = twoOptions.instAnswerClass[index];
      domItems.emotionIcon.setAttribute("src", twoOptions.emotionType[index]);

      if (selectedAnswerP && selectedAnswerP.previousElementSibling) {
        selectedAnswerP.previousElementSibling.style.backgroundColor =
          twoOptions.optionSpanBg[index];
      }
    },

    resetDesign: function () {
      domItems.quizoptionsWrapper.style.cssText = "";
      domItems.instAnsContainer.style.opacity = "0";
      domItems.nextQuestbtn.textContent = "Next";
    },

    handleStart: function (
      currPerson,
      storageQuestList,
      adminSession,
      resetFns
    ) {
      var first = (domItems.firstNameInput.value || "").trim();
      var last = (domItems.lastNameInput.value || "").trim();

      if (!first || !last) {
        alert("Please, enter your first name and last name");
        return;
      }

      var list = storageQuestList.getQuestionCollection() || [];

      // First run: no questions => bootstrap admin
      if (list.length === 0) {
        adminSession.set(true);
        this.showAdmin();
        return;
      }

      // Admin re-entry
      if (adminSession.get()) {
        this.showAdmin();
        return;
      }

      // Normal quiz flow
      resetFns.resetQuiz();
      currPerson.fullname = [first, last];
      this.showQuiz();
    },

    finalResult: function (currPerson, totalQuestions) {
      var score = currPerson.score || 0;
      var total = totalQuestions || 0;
      var percent = total > 0 ? Math.round((score / total) * 100) : 0;

      var letter = "F";
      if (percent >= 90) letter = "A";
      else if (percent >= 80) letter = "B";
      else if (percent >= 70) letter = "C";
      else if (percent >= 60) letter = "D";

      // New elements
      if (
        domItems.finalScoreName &&
        domItems.finalScoreRaw &&
        domItems.finalScorePercent &&
        domItems.finalScoreGrade
      ) {
        domItems.finalScoreName.textContent = currPerson.fullname.join(" ");
        domItems.finalScoreRaw.textContent = "Score: " + score + " / " + total;
        domItems.finalScorePercent.textContent = "Percent: " + percent + "%";
        domItems.finalScoreGrade.textContent = "Grade: " + letter;

        domItems.finalScoreGrade.classList.remove(
          "grade-a",
          "grade-b",
          "grade-c",
          "grade-d",
          "grade-f"
        );
        domItems.finalScoreGrade.classList.add("grade-" + letter.toLowerCase());
      } else if (domItems.finalScoreText) {
        // Backward compatible
        domItems.finalScoreText.textContent =
          currPerson.fullname.join(" ") +
          ", your final score is " +
          score +
          " / " +
          total +
          " (" +
          percent +
          "%)  Grade: " +
          letter;
      }

      this.showFinal();
    },

    addResultOnPanel: function (userData) {
      if (!domItems.resultsListWrapper) return;

      var list = userData.getPersonData() || [];
      domItems.resultsListWrapper.innerHTML = "";

      for (var i = 0; i < list.length; i++) {
        var resultHTML =
          '<p class="person person-' +
          i +
          '"><span class="person-' +
          i +
          '">' +
          list[i].firstname +
          " " +
          list[i].lastname +
          " - " +
          list[i].score +
          ' Points</span><button id="delete-result-btn_' +
          list[i].id +
          '" class="delete-result-btn">Delete</button></p>';

        domItems.resultsListWrapper.insertAdjacentHTML(
          "afterbegin",
          resultHTML
        );
      }
    },

    deleteResult: function (event, userData) {
      if (!event.target || !event.target.id) return;
      if (!event.target.id.startsWith("delete-result-btn_")) return;

      var getId = parseInt(event.target.id.split("_")[1], 10);
      var personArr = userData.getPersonData() || [];

      for (var i = 0; i < personArr.length; i++) {
        if (personArr[i].id === getId) {
          personArr.splice(i, 1);
          userData.setPersonData(personArr);
          break;
        }
      }
    },

    clearResultList: function (userData) {
      var list = userData.getPersonData();
      if (!list || list.length === 0) return;

      var conf = confirm("Warning! You will lose entire result list");
      if (!conf) return;

      userData.removePersonData();
      domItems.resultsListWrapper.innerHTML = "";
    },

    clearNameInputs: clearInputs,
  };
})();

/********************************
 *********** CONTROLLER **********
 ********************************/
var controller = (function (quizCtrl, UICtrl) {
  var dom = UICtrl.getDomItems;

  // --- Admin entry point button (Landing) ---
  var enterAdminBtn = document.getElementById("enter-admin-btn");
  if (enterAdminBtn) {
    enterAdminBtn.addEventListener("click", function () {
      quizCtrl.getAdminSession.set(true);
      location.reload();
    });
  }

  // Keyboard shortcuts:
  // Ctrl+Shift+A => enter admin
  // Esc => exit admin (if in admin)
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey && e.shiftKey && (e.key === "A" || e.key === "a")) {
      quizCtrl.getAdminSession.set(true);
      location.reload();
    }
    if (e.key === "Escape" && quizCtrl.getAdminSession.get()) {
      quizCtrl.getAdminSession.clear();
      location.reload();
    }
  });

  // Helpers so UI can reset quiz cleanly
  var resetFns = {
    resetQuiz: function () {
      quizCtrl.resetQuizProgress();
      quizCtrl.resetCurrentPerson();
      UICtrl.resetDesign();
      UICtrl.displayQuestion(
        quizCtrl.getQuestionLocalStorage,
        quizCtrl.getQuizProgress
      );
      UICtrl.displayProgress(
        quizCtrl.getQuestionLocalStorage,
        quizCtrl.getQuizProgress
      );
    },
  };

  // Build admin dynamic inputs
  UICtrl.addInputsDynamically();

  // Render lists on load
  UICtrl.createQuestionList(quizCtrl.getQuestionLocalStorage);
  UICtrl.addResultOnPanel(quizCtrl.getPersonLocalStorage);

  // Show correct starting view
  if (quizCtrl.getAdminSession.get()) UICtrl.showAdmin();
  else UICtrl.showLanding();

  // Admin: insert question
  if (dom.questInsertBtn) {
    dom.questInsertBtn.addEventListener("click", function () {
      var adminOptions = document.querySelectorAll(".admin-option");
      var ok = quizCtrl.addQuestionOnLocalStorage(
        dom.newQuestionText,
        adminOptions
      );
      if (ok) UICtrl.createQuestionList(quizCtrl.getQuestionLocalStorage);
    });
  }

  // Admin: edit question
  if (dom.insertedQuestsWrapper) {
    dom.insertedQuestsWrapper.addEventListener("click", function (e) {
      UICtrl.editQuestList(
        e,
        quizCtrl.getQuestionLocalStorage,
        UICtrl.addInputsDynamically,
        UICtrl.createQuestionList
      );
    });
  }

  // Admin: clear questions (also clears admin session so bootstrap can occur again)
  if (dom.questsClearBtn) {
    dom.questsClearBtn.addEventListener("click", function () {
      UICtrl.clearQuestList(quizCtrl.getQuestionLocalStorage);
      quizCtrl.getAdminSession.clear();
      location.reload();
    });
  }

  // Admin: clear results
  if (dom.clearResultsBtn) {
    dom.clearResultsBtn.addEventListener("click", function () {
      UICtrl.clearResultList(quizCtrl.getPersonLocalStorage);
    });
  }

  // Admin: delete a single result
  if (dom.resultsListWrapper) {
    dom.resultsListWrapper.addEventListener("click", function (e) {
      UICtrl.deleteResult(e, quizCtrl.getPersonLocalStorage);
      UICtrl.addResultOnPanel(quizCtrl.getPersonLocalStorage);
    });
  }

  // Admin: exit admin
  if (dom.adminLogoutBtn) {
    dom.adminLogoutBtn.addEventListener("click", function () {
      quizCtrl.getAdminSession.clear();
      location.reload();
    });
  }

  // Landing: start (or bootstrap admin)
  if (dom.startQuizBtn) {
    dom.startQuizBtn.addEventListener("click", function () {
      UICtrl.handleStart(
        quizCtrl.getCurrPersonData,
        quizCtrl.getQuestionLocalStorage,
        quizCtrl.getAdminSession,
        resetFns
      );
    });
  }

  // Enter key from last name starts too
  if (dom.lastNameInput) {
    dom.lastNameInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        UICtrl.handleStart(
          quizCtrl.getCurrPersonData,
          quizCtrl.getQuestionLocalStorage,
          quizCtrl.getAdminSession,
          resetFns
        );
      }
    });
  }

  // Quiz: initial render (safe even if hidden)
  UICtrl.displayQuestion(
    quizCtrl.getQuestionLocalStorage,
    quizCtrl.getQuizProgress
  );
  UICtrl.displayProgress(
    quizCtrl.getQuestionLocalStorage,
    quizCtrl.getQuizProgress
  );

  // Quiz: choose an option (event delegation)
  if (dom.quizoptionsWrapper) {
    dom.quizoptionsWrapper.addEventListener("click", function (e) {
      var target = e.target;
      if (!target || !target.className) return;

      var cls = target.className;
      if (typeof cls !== "string" || cls.indexOf("choice-") !== 0) return;

      var answerP = document.querySelector(
        ".quiz-options-wrapper div p." + cls
      );
      if (!answerP) return;

      var ansText = answerP.textContent;
      var correct = quizCtrl.checkAnswer(ansText);

      UICtrl.newDesign(correct, answerP);

      if (quizCtrl.isFinished()) {
        dom.nextQuestbtn.textContent = "Finish";
      }
    });
  }

  // Quiz: next / finish
  if (dom.nextQuestbtn) {
    dom.nextQuestbtn.addEventListener("click", function () {
      var list = quizCtrl.getQuestionLocalStorage.getQuestionCollection() || [];
      if (list.length === 0) return;

      if (quizCtrl.isFinished()) {
        quizCtrl.addPerson();
        UICtrl.finalResult(quizCtrl.getCurrPersonData, list.length);
      } else {
        UICtrl.resetDesign();
        quizCtrl.getQuizProgress.questionIndex++;
        UICtrl.displayQuestion(
          quizCtrl.getQuestionLocalStorage,
          quizCtrl.getQuizProgress
        );
        UICtrl.displayProgress(
          quizCtrl.getQuestionLocalStorage,
          quizCtrl.getQuizProgress
        );
      }
    });
  }

  // Final: logout
  if (dom.finalLogoutBtn) {
    dom.finalLogoutBtn.addEventListener("click", function () {
      location.reload();
    });
  }
})(quizController, UIController);
