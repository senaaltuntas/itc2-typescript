import { quiz, quizPage } from "../globals.ts";
import { QuestionMode } from "../types/enum/QuestionMode.ts";
import { QuestionService } from "../services/QuestionService.ts";
import { ICategory } from "../types/interfaces/ICategory.ts";
import { Difficulty } from "../types/enum/Difficulty.ts";
import { disableEl, displayAlert, enableEl, getElementWrapper } from "../utils";
import Question from "../models/Question.ts";

const questionService = new QuestionService();

// language=HTML
const apiModeHtml: string = `
    <h2>API questions</h2>
    <p>Configure the API for retrieving questions</p>
    <select class="form-select" id="input-difficulty" data-testid="input-difficulty"></select>
    <select class="form-select mt-2" id="input-category" data-testid="input-category"></select>
    <button id="btn-fetch-questions" class="btn btn-primary mt-2" data-testid="btn-fetch-questions">Fetch questions</button>`;

// language=HTML
const customModeHtml: string = `
    <h2>Custom questions</h2>
    <div class="row mb-3">
        <label for="input-question" class="col-sm-2 col-form-label">Question</label>
        <div class="col-sm-10">
            <input class="form-control" id="input-question" data-testid="input-question">
        </div>
    </div>
    <div class="row mb-3">
        <label for="input-correct-answer" class="col-sm-2 col-form-label">Correct answer</label>
        <div class="col-sm-10">
            <input class="form-control" id="input-correct-answer" data-testid="input-correct-answer">
        </div>
    </div>
    <div class="row mb-3">
        <label for="input-incorrect-answer" class="col-sm-2 col-form-label">Incorrect answer</label>
        <div class="col-sm-10">
            <div class="input-group">
                <input id="input-incorrect-answer" type="text" class="form-control" aria-label="Recipient's username"
                       aria-describedby="button-addon2" data-testid="input-incorrect-answer">
                <button class="btn btn-outline-secondary" type="button" id="btn-add-incorrect-answer" data-testid="btn-add-incorrect-answer">Add</button>
            </div>
        </div>
    </div>
    <table class="table table-bordered">
        <thead>
        <tr>
            <th scope="col">Question</th>
            <th scope="col">Correct answer</th>
            <th scope="col">Incorrect answers</th>
        </tr>
        </thead>
        <tbody>
        <tr>
            <td id="output-question" data-testid="output-question"></td>
            <td>
                <ul id="output-correct-answer" data-testid="output-correct-answer">
                </ul>
            </td>
            <td>
                <ul id="output-incorrect-answers" data-testid="output-incorrect-answers">
                </ul>
            </td>
        </tr>
        </tbody>
    </table>
    <button type="submit" class="btn btn-primary" id="btn-submit-question" data-testid="btn-submit-question">Submit question</button>
`;

//language=HTML
const questionsHtml: string = `
    <h2 class="mt-2">Confirmed questions <span id="question-counter" data-testid="question-counter">(0/0)</span></h2>
    <ul id="questions" data-testid="questions">No questions to display</ul>
`;

const fillCategories = async () => {
    const select = getElementWrapper<HTMLSelectElement>("#input-category");
    const categories = await questionService.getCategories();
    console.log("Categories", categories)
    categories.forEach((c: ICategory) => {
        const option = document.createElement("option");
        option.value = c.id.toString();
        option.text = c.name;
        select.appendChild(option);
    });
}

const fillDifficulty = async () => {
    const select = getElementWrapper<HTMLSelectElement>("#input-difficulty");
    Object.keys(Difficulty).forEach(key => {
        const option = document.createElement("option");
        option.value = key.toLowerCase();
        option.text = key;
        select.appendChild(option);
    });
};

export class QuestionsPage {
    private tempQuestion = new Question("");


    public constructor() {
    }

    public init(contentElement: HTMLElement) {
        //language=HTML
        let htmlToShow = quiz.getQuestionMode() === QuestionMode.Api ? apiModeHtml : customModeHtml;
        
        const fullHtml = `
            <div class="row">
                <div class="col">
                    <p data-testid="intro">A quiz can not start without questions. Add questions to the quiz by fetching them from an API or by adding them manually.</p>
                </div>
            </div>
            <div class="row">
                <div class="col">${htmlToShow}</div>
                <div class="col">${questionsHtml}</div>
            </div>
            <hr>
            <div class="row">
                <div class="col">
                    <button class="btn btn-success w-100" id="btn-start-quiz" data-testid="btn-start-quiz" disabled>Start quiz</button>
                </div>
            </div>
        `;

        contentElement.innerHTML = fullHtml;
        this.updateQuestionsDisplay();

        const button = getElementWrapper<HTMLButtonElement>('#btn-start-quiz');
        disableEl(button);

        if (quiz.getQuestionMode() === QuestionMode.Api) 
        {
            fillCategories();
            fillDifficulty();

            getElementWrapper<HTMLButtonElement>('#btn-fetch-questions')
                .addEventListener('click', this.fetchQuestions);

        }
        else
        {
            getElementWrapper<HTMLButtonElement>('#btn-add-incorrect-answer')
            .addEventListener('click', this.addIncorrectAnswer);

            const submitButton = getElementWrapper<HTMLButtonElement>('#btn-submit-question');
            submitButton.addEventListener('click', this.submitQuestion);

            const inputQuestion = getElementWrapper<HTMLInputElement>('#input-question');
            inputQuestion.addEventListener('input', this.updateTempQuestionPreview);

            const inputCorrectAnswer = getElementWrapper<HTMLInputElement>('#input-correct-answer');
            inputCorrectAnswer.addEventListener('input', this.updateTempQuestionPreview);
        }
         getElementWrapper<HTMLButtonElement>('#btn-start-quiz')
                .addEventListener('click', () => {
                    quiz.startQuiz();
                    quizPage.init(getElementWrapper("#content"));
                });
    }

    private fetchQuestions = async () => {
        const difficulty = getElementWrapper<HTMLSelectElement>('#input-difficulty').value;
        const category = parseInt(getElementWrapper<HTMLSelectElement>('#input-category').value);

        const questions = await questionService.getQuestions(
            quiz.quizDuration,
            category,
            difficulty
        );

        if (questions.length === 0) {
            displayAlert("No questions found.");
            return;
        }

        questions.forEach(q => {
            if (quiz.questions.length < quiz.quizDuration) {
                quiz.addQuestion(q);
            }
        });

        this.updateQuestionsDisplay();
        this.updateStartButtonState();

        if (quiz.questions.length >= quiz.quizDuration) {
            const fetchBtn = getElementWrapper<HTMLButtonElement>('#btn-fetch-questions');
            disableEl(fetchBtn);
        }
    }

    private updateQuestionsDisplay() {
        const container = getElementWrapper<HTMLDivElement>('#questions');

        container.innerHTML = "";

        if(quiz.questions.length === 0)
        {
            container.textContent = "No questions to display";
            return;
        }

        quiz.questions.forEach(q => {
            const li = document.createElement("li");

            const answers = q.answers.map(a => a.text).join(", ");

            li.textContent = `Question: ${q.question} | Answers: ${answers}`;

            container.appendChild(li);
        });

        const counter = getElementWrapper<HTMLSpanElement>('#question-counter');
        counter.textContent = `(${quiz.questions.length}/${quiz.quizDuration})`;
    }

    private updateStartButtonState = () => {
        const button = getElementWrapper<HTMLButtonElement>('#btn-start-quiz');

        if (quiz.questions.length >= quiz.quizDuration) {
            enableEl(button);
        }
    }

    private addIncorrectAnswer = () => {
        //inputs ophalen
        const inputIncorrectAnswer = getElementWrapper<HTMLInputElement>('#input-incorrect-answer');

        if(inputIncorrectAnswer.value.trim() === "")
        {
            displayAlert("Incorrect answer can not be empty");
            return;
        }
        //fout antwoord toevoegen aan de tijdelijke vraag
        this.tempQuestion.addAnswer({
            text: inputIncorrectAnswer.value,
            isCorrect: false
        });

        //output ophalen waar we de foute antwoorden tonen
        const outputIncorrectAnswers = getElementWrapper<HTMLUListElement>('#output-incorrect-answers');

        //nieuw list item maken voor het foute antwoord
        const li = document.createElement('li');
        li.textContent = inputIncorrectAnswer.value;

        //list item toevoegen aan de outputlijst
        outputIncorrectAnswers.appendChild(li);

        //inputveld leegmaken voor volgend fout antwoord
        inputIncorrectAnswer.value = "";

    }

    private submitQuestion = () => {

        //inputs ophalen
        const inputQuestion = getElementWrapper<HTMLInputElement>('#input-question');
        const inputCorrectAnswer = getElementWrapper<HTMLInputElement>('#input-correct-answer');

        //validaties uitvoeren
        if(inputQuestion.value.trim().split(" ").length < 5){
            displayAlert("Question should contain at least 5 words");
            return;
        }

           if(inputCorrectAnswer.value.trim() === "")
        {
            displayAlert("Question should contain at least 1 correct answer which can not be empty");
            return;
        }

        const incorrectAnswers = this.tempQuestion.answers.filter(a => !a.isCorrect);
        if(incorrectAnswers.length < 2)
        {
            displayAlert("Question should contain at least 2 incorrect answers");
            return;
        }

        //vraagtekst in tempQuestion zetten
        this.tempQuestion.question = inputQuestion.value;

        // correct answer toevoegen aan tempQuestion
        this.tempQuestion.addAnswer({
            text: inputCorrectAnswer.value,
            isCorrect: true
        });

        // tempQuestion toevoegen aan quiz
        quiz.addQuestion(this.tempQuestion);

        //scherm updaten
        this.updateQuestionsDisplay();
        this.updateStartButtonState();


        //resetten voor volgende vraag
        this.tempQuestion = new Question("");

        inputQuestion.value = "";
        inputCorrectAnswer.value = "";

        const inputIncorrectAnswer = getElementWrapper<HTMLInputElement>('#input-incorrect-answer');
        inputIncorrectAnswer.value = "";

        const outputIncorrectAnswers = getElementWrapper<HTMLUListElement>('#output-incorrect-answers');
        outputIncorrectAnswers.innerHTML = "";

    }

    private updateTempQuestionPreview = () => {
        //input = waar gebruiker typt
        const inputQuestion = getElementWrapper<HTMLInputElement>('#input-question');
        const inputCorrectAnswer = getElementWrapper<HTMLInputElement>('#input-correct-answer');

        //output = waar we het tonen in de preview
        const outputQuestion = getElementWrapper<HTMLTableCellElement>('#output-question');
        const outputCorrectAnswer = getElementWrapper<HTMLTableCellElement>('#output-correct-answer');

        outputQuestion.textContent = inputQuestion.value;
        outputCorrectAnswer.textContent = inputCorrectAnswer.value;
    }
}