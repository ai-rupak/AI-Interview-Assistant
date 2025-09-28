// store/useInterviewStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Answer {
  questionId: string;
  userAnswer: string;
  aiFeedback?: string;
  aiRating?: number;
  timeTaken: number;
}

interface InterviewStore {
  currentIndex: number;
  answers: Answer[];
  isCompleted: boolean;
  setAnswer: (ans: Answer) => void;
  nextQuestion: () => void;
  reset: () => void;
}

export const useInterviewStore = create<InterviewStore>()(
  persist(
    (set, get) => ({
      currentIndex: 0,
      answers: [],
      isCompleted: false,
      setAnswer: (ans) =>
        set((state) => ({
          answers: [
            ...state.answers.filter((a) => a.questionId !== ans.questionId),
            ans,
          ],
        })),
      nextQuestion: () =>
        set((state) => {
          const nextIndex = state.currentIndex + 1;
          return {
            currentIndex: nextIndex,
            isCompleted: nextIndex >= state.answers.length,
          };
        }),
      reset: () => set({ currentIndex: 0, answers: [], isCompleted: false }),
    }),
    { name: "mock-interview-progress" }
  )
);
