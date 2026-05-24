import Question from "./Question";
import Player from "./Player";
import { QuestionMode } from "../types/enum/QuestionMode";
import { GameMode } from "../types/enum/GameMode.ts";

export class Quiz {
    public isRunning: boolean = false;
    public questions: Question[] = [];
    public quizDuration: number = 0;
    public players: Player[] = [];
    private currentQuestionIndex: number;
    private currentPlayerIndex: number;
    private gameMode: GameMode;
    private questionMode: QuestionMode;
    private numberOfPlayers: number = 1;
    private totalAmountOfQuestionToBeAsked: number = 0;
    private amountOfQuestionsAlreadyAsked: number = 0;

    public constructor(duration: number) { 
        this.quizDuration = duration;

        this.questions = [];
        this.players = [];

        this.gameMode = GameMode.Single;
        this.currentQuestionIndex = 0;
        this.currentPlayerIndex = 0;
        this.questionMode = QuestionMode.Custom;
    }

    public getGameMode(): GameMode 
    { 
        return this.gameMode; 
    }

    public getQuestionMode(): QuestionMode 
    { 
        return this.questionMode; 
    }

    public getNumberOfPlayers(): number 
    { 
        return this.numberOfPlayers; 
    }

    public getCurrentPlayerName(): string 
    {
        return this.players[this.currentPlayerIndex].name;
    }

    public getCurrentQuestion():Question 
    { 
        return this.questions[this.currentQuestionIndex]; 
    }

    public updateCurrentPlayerScore(amount: number) 
    { 
        this.players[this.currentPlayerIndex].score += amount;
    }

    public setQuestionMode(mode: QuestionMode) 
    {
        this.questionMode = mode;
    }

    private updateTotalAmountOfQuestionToBeAsked()
    {
        this.totalAmountOfQuestionToBeAsked = this.questions.length * this.getAmountOfPlayers();
    }

    public addQuestion(q: Question) 
    { 
        this.questions.push(q);
    }

    public addPlayer(name: string) 
    { 
        const player = new Player(name);
        this.players.push(player);
    }

    private getAmountOfPlayers(): number 
    {
        return this.players.length;
    }

    public removePlayer(name: string) 
    { 
        this.players = this.players.filter(p => p.name !== name);
    }

    public startQuiz()
    { 
        this.updateTotalAmountOfQuestionToBeAsked();
        this.shuffleAnswersInQuestions();
        this.isRunning = true;
    }

    public testIfAnswerIsCorrect(answer: string): boolean 
    { 
        const currentQuestion = this.getCurrentQuestion();

    return currentQuestion.answers.some(a => a.text === answer && a.isCorrect);
    }

    public nextQuestion()
    {
        this.amountOfQuestionsAlreadyAsked++;

        if (this.amountOfQuestionsAlreadyAsked >= this.totalAmountOfQuestionToBeAsked)
        {
            this.endQuiz();
            return;
        }

        this.currentQuestionIndex++;

        if (this.currentQuestionIndex >= this.questions.length)
        {
            this.currentQuestionIndex = 0;
            this.currentPlayerIndex++;
        }
    }

    private shuffleAnswersInQuestions()
    {
        for (const question of this.questions) 
        {
            question.answers.sort(() => Math.random() - 0.5);
        }
    }

    private endQuiz() 
    {
        this.isRunning = false;
    }

    public setGameMode(gameMode: GameMode, amountOfPlayers: number)
    {
        this.gameMode = gameMode;
        this.numberOfPlayers = amountOfPlayers;

        this.currentPlayerIndex = 0;
        this.currentQuestionIndex = 0;
    }

    public sortPlayersByScore() 
    {
        return this.players.sort((a, b) => b.score - a.score);
    }

    public resetGame() 
    {
        this.isRunning = false;
        this.questions = [];
        this.players = [];

        this.gameMode = GameMode.Single;
        this.questionMode = QuestionMode.Custom;
        this.numberOfPlayers = 1;

        this.currentPlayerIndex = 0;
        this.currentQuestionIndex = 0;
        this.totalAmountOfQuestionToBeAsked = 0;
        this.amountOfQuestionsAlreadyAsked = 0;
    }
}
