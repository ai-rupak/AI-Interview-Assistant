import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { TooltipButton } from "./tooltip-button";
import { Volume2, VolumeX, Clock, ChevronLeft, ChevronRight, RotateCcw, Play } from "lucide-react";
import RecordAnswer from "./record-answer";
import { useNavigate, useParams } from "react-router-dom";

interface Question {
  question: string;
  answer: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

interface QuestionSectionProps {
  questions: Question[];
}

interface SavedProgress {
  currentQuestionIndex: number;
  completedQuestions: number[];
  timestamp: number;
}

export const QuestionSection = ({ questions }: QuestionSectionProps) => {
  const navigate = useNavigate();
  const {interviewId} = useParams<{interviewId: string}>();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWebCam, setIsWebCam] = useState(false);
  const [currentSpeech, setCurrentSpeech] = useState<SpeechSynthesisUtterance | null>(null);
  const [completedQuestions, setCompletedQuestions] = useState<Set<number>>(new Set());
  const [isInitialized, setIsInitialized] = useState(false);
  const [showWelcomeBack, setShowWelcomeBack] = useState(false);
  const [savedProgress, setSavedProgress] = useState<SavedProgress | null>(null);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const STORAGE_KEY = 'question_progress';
  
  // Load saved progress on component mount
  useEffect(() => {
    const loadProgress = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const progress: SavedProgress = JSON.parse(saved);
          // Only load if saved within last 24 hours
          const isRecent = Date.now() - progress.timestamp < 24 * 60 * 60 * 1000;
          if (isRecent && progress.currentQuestionIndex < questions.length) {
            setSavedProgress(progress);
            setShowWelcomeBack(true);
          }
        }
      } catch (error) {
        console.warn('Failed to load progress from localStorage:', error);
      }
      setIsInitialized(true);
    };

    if (questions.length > 0) {
      loadProgress();
    }
  }, [questions.length]);

  // Save progress to localStorage
  const saveProgress = (questionIndex: number, completed: Set<number>) => {
    try {
      const progress: SavedProgress = {
        currentQuestionIndex: questionIndex,
        completedQuestions: Array.from(completed),
        timestamp: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.warn('Failed to save progress to localStorage:', error);
    }
  };

  // Handle welcome back modal actions
  const handleContinue = () => {
    if (savedProgress) {
      setCurrentQuestionIndex(savedProgress.currentQuestionIndex);
      setCompletedQuestions(new Set(savedProgress.completedQuestions));
    }
    setShowWelcomeBack(false);
  };

  const handleStartFresh = () => {
    setCurrentQuestionIndex(0);
    setCompletedQuestions(new Set());
    localStorage.removeItem(STORAGE_KEY);
    setShowWelcomeBack(false);
  };

  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const currentQuestion = questions[currentQuestionIndex];
  
  // Get timer duration based on difficulty
  const getTimerDuration = (difficulty: string = 'medium') => {
    switch (difficulty) {
      case 'easy': return 20;
      case 'medium': return 60;
      case 'hard': return 120;
      default: return 60;
    }
  };

  // Initialize timer when question changes
  useEffect(() => {
    if (currentQuestion && isInitialized) {
      const duration = getTimerDuration(currentQuestion.difficulty);
      setTimeLeft(duration);
    }
  }, [currentQuestionIndex, currentQuestion, isInitialized]);

  // Timer countdown effect
  useEffect(() => {
    if (!isInitialized) return;

    if (timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && currentQuestion) {
      // Auto-submit and move to next question
      handleAutoSubmit();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [timeLeft, currentQuestion, isInitialized]);

  const handleAutoSubmit = () => {
    const newCompleted = new Set([...completedQuestions, currentQuestionIndex]);
    setCompletedQuestions(newCompleted);
    
    // Move to next question if available
    if (currentQuestionIndex < questions.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      saveProgress(nextIndex, newCompleted);
    } else {
      saveProgress(currentQuestionIndex, newCompleted);
    }
    
    // Stop any playing speech
    if (isPlaying && currentSpeech) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setCurrentSpeech(null);
    }
  };

  const handlePlayQuestion = (qst: string) => {
    if (isPlaying && currentSpeech) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setCurrentSpeech(null);
    } else {
      if ("speechSynthesis" in window) {
        const speech = new SpeechSynthesisUtterance(qst);
        window.speechSynthesis.speak(speech);
        setIsPlaying(true);
        setCurrentSpeech(speech);

        speech.onend = () => {
          setIsPlaying(false);
          setCurrentSpeech(null);
        };
      }
    }
  };

  const goToPrevious = () => {
    if (currentQuestionIndex > 0) {
      const prevIndex = currentQuestionIndex - 1;
      setCurrentQuestionIndex(prevIndex);
      saveProgress(prevIndex, completedQuestions);
    }
  };

  const goToNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      const newCompleted = new Set([...completedQuestions, currentQuestionIndex]);
      const nextIndex = currentQuestionIndex + 1;
      setCompletedQuestions(newCompleted);
      setCurrentQuestionIndex(nextIndex);
      saveProgress(nextIndex, newCompleted);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string = 'medium') => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    }
  };

  const getTimerColor = (timeLeft: number, totalTime: number) => {
    if (totalTime === 0) return 'text-gray-600';
    const percentage = timeLeft / totalTime;
    if (percentage > 0.5) return 'text-green-600';
    if (percentage > 0.2) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Don't render until initialized
  if (!isInitialized || !currentQuestion) {
    return (
      <div className="w-full min-h-96 border rounded-md p-6 flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const totalTime = getTimerDuration(currentQuestion.difficulty);
  const progressPercentage = Math.min(((completedQuestions.size) / questions.length) * 100, 100);
  if(currentQuestionIndex === 5){
    navigate(`/generate/feedback/${interviewId} `, { replace: true });
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Welcome Back Modal */}
      {showWelcomeBack && savedProgress && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <RotateCcw className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Welcome Back!</h2>
              <p className="text-gray-600">
                We found your previous session from{' '}
                <span className="font-medium">{formatTimeAgo(savedProgress.timestamp)}</span>
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Progress:</span>
                <span className="font-medium">
                  Question {savedProgress.currentQuestionIndex + 1} of {questions.length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Completed:</span>
                <span className="font-medium text-emerald-600">
                  {savedProgress.completedQuestions.length} questions
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${(savedProgress.completedQuestions.length / questions.length) * 100}%` 
                  }}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleStartFresh}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Start Fresh
              </button>
              <button
                onClick={handleContinue}
                className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="border rounded-lg p-4 sm:p-6 space-y-6">
        {/* Progress Section */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span>{completedQuestions.size} completed • {questions.length - completedQuestions.size} remaining</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-emerald-500 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Question Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-medium capitalize border",
              getDifficultyColor(currentQuestion.difficulty)
            )}>
              {currentQuestion.difficulty || 'medium'}
            </span>
            <div className={cn(
              "flex items-center gap-2 font-mono text-lg font-semibold",
              getTimerColor(timeLeft, totalTime)
            )}>
              <Clock className="w-4 h-4" />
              <span>{formatTime(timeLeft)}</span>
            </div>
          </div>
          
          <TooltipButton
            content={isPlaying ? "Stop" : "Play Question"}
            icon={
              isPlaying ? (
                <VolumeX className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Volume2 className="w-5 h-5 text-muted-foreground" />
              )
            }
            onClick={() => handlePlayQuestion(currentQuestion.question)}
          />
        </div>

        {/* Question Content */}
        <div className="space-y-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-base sm:text-lg text-gray-800 leading-relaxed">
              {currentQuestion.question}
            </p>
          </div>

          <RecordAnswer
            question={currentQuestion}
            isWebCam={isWebCam}
            setIsWebCam={setIsWebCam}
          />
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <button
            onClick={goToPrevious}
            disabled={currentQuestionIndex === 0}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
              currentQuestionIndex === 0
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-700 hover:bg-gray-100"
            )}
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          
          <div className="flex items-center gap-1">
            {questions.map((_, index) => (
              <div
                key={index}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  index === currentQuestionIndex 
                    ? "bg-emerald-500 ring-2 ring-emerald-200" 
                    : completedQuestions.has(index)
                    ? "bg-emerald-300"
                    : "bg-gray-300"
                )}
              />
            ))}
          </div>

          <button
            onClick={goToNext}
            disabled={currentQuestionIndex === questions.length - 1}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
              currentQuestionIndex === questions.length - 1
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-700 hover:bg-gray-100"
            )}
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
            
      </div>
    </div>
  );
};