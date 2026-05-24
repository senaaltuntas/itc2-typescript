import Question from "../models/Question";
import { IApiQuestion } from "../types/interfaces/IApiQuestion.ts";
import { displayAlert } from "../utils";

export class QuestionService {
    baseUrl: string = 'https://opentdb.com/api.php?'
    categoryUrl: string = 'https://opentdb.com/api_category.php'

    constructor() {
    }

    getCategories = async () => { 
        const response = await fetch(this.categoryUrl);

        if(!response.ok)
        {
            displayAlert("Something went wrong while fetching categories.");
            return [];
        }

        const data = await response.json();

        return data.trivia_categories;

        
    }

    getQuestions = async (amount: number, category: number, difficulty: string) => {
        const response = await fetch(
            this.baseUrl + `amount=${amount}&category=${category}&difficulty=${difficulty}&type=multiple`
        );

        if(!response.ok){
            displayAlert("Something went wrong while fetching questions.");
            return[];
        }

        const data = await response.json();

        return this.mapQuestionsToQuestionModel(data.results);
    }

    mapQuestionsToQuestionModel = (questions: IApiQuestion[]): Question[] => {

        let questionList: Question[] = [];

        for (const q of questions) {
            const question = new Question(q.question);
            question.addAnswer({ text: q.correct_answer, isCorrect: true });
            q.incorrect_answers.forEach(a => question.addAnswer({ text: a, isCorrect: false }));
            questionList.push(question);
        }

        return questionList;
    }
}