import type { Interview } from "@/types";
import { CustomBreadCrumb } from "./custom-bread-crumb";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { toast } from "sonner";
import { Headings } from "./headings";
import { Button } from "./ui/button";
import { Loader, Trash2 } from "lucide-react";
import { Separator } from "./ui/separator";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { chatSession } from "@/scripts";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebase.config";
import { ResumeUpload } from "./resume-upload";

interface FormMockInterviewProps {
  initialData: Interview | null;
}

const formSchema = z.object({
  position: z
    .string()
    .min(1, "Position is required")
    .max(100, "Position must be 100 characters or less"),
  description: z.string().min(10, "Description is required"),
  experience: z.coerce
    .number()
    .min(0, "Experience cannot be empty or negative"),
  techStack: z.string().min(1, "Tech stack must be at least a character"),
});

type FormData = z.infer<typeof formSchema>;

export const FormMockInterview = ({ initialData }: FormMockInterviewProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {},
  });
  const { isValid, isSubmitting } = form.formState;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { interviewId } = useParams<{ interviewId: string }>();
  const { userId } = useAuth();
  const [chatPrompt, setChatPrompt] = useState<string | null>(null);
const [missingFields, setMissingFields] = useState<string[]>([]);
const [candidateData, setCandidateData] = useState<any>({});

  const title = initialData
    ? initialData.position
    : "Create a new mock interview";

  const breadCrumpPage = initialData ? initialData?.position : "Create";
  const actions = initialData ? "Save Changes" : "Create";
  
  const toastMessage = initialData
    ? { title: "Updated..!", description: "Changes saved successfully..." }
    : { title: "Created..!", description: "New Mock Interview created..." };


  const cleanAiResponse = (responseText: string) => {
    // Step 1: Trim any surrounding whitespace
    let cleanText = responseText.trim();

    // Step 2: Remove any occurrences of "json" or code block symbols (``` or `)
    cleanText = cleanText.replace(/(json|```|`)/g, "");

    // Step 3: Extract a JSON array by capturing text between square brackets
    const jsonArrayMatch = cleanText.match(/\[.*\]/s);
    if (jsonArrayMatch) {
      cleanText = jsonArrayMatch[0];
    } else {
      throw new Error("No JSON array found in response");
    }

    // Step 4: Parse the clean JSON text into an array of objects
    try {
      return JSON.parse(cleanText);
    } catch (error) {
      throw new Error("Invalid JSON format: " + (error as Error)?.message);
    }
  };

const generateAiResponse = async (data: FormData & typeof candidateData) => {
  const prompt = `
You are an AI interview assistant. 
Generate EXACTLY 6 technical interview questions for a **${data.position}** role. 
Use BOTH the job details and the candidate's resume to guide relevance.

Requirements:
- 2 Easy questions
- 2 Medium questions
- 2 Hard questions
- Focus on ${data.techStack} and related full stack concepts
- Questions should align with ${data.experience} years of experience
- Return ONLY a JSON array, strictly in this format:

[
  { "difficulty": "easy", "question": "..."  , "answer": "..." },
  { "difficulty": "easy", "question": "..." , "answer": "..."},
  { "difficulty": "medium", "question": "..." ,"answer": "..."},
  { "difficulty": "medium", "question": "..." ,"answer": "..."},
  { "difficulty": "hard", "question": "..." ,"answer": "..."},
  { "difficulty": "hard", "question": "..." ,"answer": "..."}
]

Candidate Information:
- Name: ${data.name}
- Email: ${data.email}
- Phone: ${data.phone}

Job Details:
- Position: ${data.position}
- Description: ${data.description}
- Years of Experience: ${data.experience}
- Tech Stack: ${data.techStack}

Candidate Resume (raw text):
${data.resumeText}
`;

  const aiResult = await chatSession.sendMessage(prompt);
  const cleanedResponse = cleanAiResponse(aiResult.response.text());
  return cleanedResponse;
};
const handleExtract = (data: any) => {
  const candidate = {
    name: data.name || "",
    email: data.email || "",
    phone: data.phone || "",
    resumeText: data.rawText || "",
  };

  let missing: string[] = [];
  if (!candidate.name) missing.push("name");
  if (!candidate.email) missing.push("email");
  if (!candidate.phone) missing.push("phone");

  setCandidateData(candidate);
  setMissingFields(missing);

  if (missing.length > 0) {
    setChatPrompt(`Hi! I could not find your ${missing[0]} in your resume. Could you please provide it?`);
  } else {
    // Save temporarily in localStorage until final submit
    localStorage.setItem("candidateData", JSON.stringify(candidate));
    toast.success("Resume details extracted! Please complete the job info form.");
  }
};
const onSubmit = async (data: FormData) => {
  try {
    setLoading(true);

    // ✅ Merge job details (form) + candidate data (resume + name/email/phone)
    const mergedData = {
      ...data,
      ...candidateData,
      userId,
    };

    // ✅ Pass full merged data into AI
    const aiResult = await generateAiResponse(mergedData);

    if (initialData) {
      // update interview
      await updateDoc(doc(db, "interviews", initialData.id), {
        ...mergedData,
        questions: aiResult,
        updateAt: serverTimestamp(),
      });
    } else {
      // create new interview
      await addDoc(collection(db, "interviews"), {
        ...mergedData,
        questions: aiResult,
        createdAt: serverTimestamp(),
        updateAt: serverTimestamp(),
      });
    }

    // ✅ Save to localStorage for refresh persistence
    localStorage.setItem(
      "interviewData",
      JSON.stringify({ ...mergedData, questions: aiResult })
    );

    toast(toastMessage.title, { description: toastMessage.description });
    navigate(`/generate/interview/${interviewId}`, { replace: true });
  } catch (error) {
    console.error(error);
    toast.error("Error..", {
      description: "Something went wrong. Please try again later",
    });
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    if (initialData) {
      form.reset({
        position: initialData.position,
        description: initialData.description,
        experience: initialData.experience,
        techStack: initialData.techStack,
      });
    }
  }, [initialData, form]);
  


  return (
    <div className="w-full flex-col space-y-4">
      {" "}
      <CustomBreadCrumb
        breadCrumbPage={breadCrumpPage}
        breadCrumpItems={[{ label: "Mock Interviews", link: "/generate" }]}
      />
      <div className="mt-4 flex items-center justify-between w-full">
        <Headings title={title} isSubHeading />

        {initialData && (
          <Button size={"icon"} variant={"ghost"}>
            <Trash2 className="min-w-4 min-h-4 text-red-500" />
          </Button>
        )}
      </div>
      <Separator className="my-4" />
      <div className="my-6"></div>
      {chatPrompt && (
        <div className="mt-6 p-4 border rounded-lg bg-gray-50">
          <p className="font-semibold mb-2">Chatbot</p>
          <p className="mb-2">{chatPrompt}</p>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const input = (e.currentTarget.elements.namedItem("chatInput") as HTMLInputElement).value;
              if (!input) return;

              // Save user response
              const currentField = missingFields[0];
              const updatedData = { ...candidateData, [currentField]: input };

              setCandidateData(updatedData);

              // Remove the answered field
              const remaining = missingFields.slice(1);

              if (remaining.length > 0) {
                setMissingFields(remaining);
                setChatPrompt(`Thanks! Now could you please provide your ${remaining[0]}?`);
              } else {
                // ✅ All fields collected
                await addDoc(collection(db, "candidates"), {
                  ...updatedData,
                  createdAt: serverTimestamp(),
                });
                setChatPrompt(null);
                toast.success("All details collected! Proceeding to interview...");
                
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              name="chatInput"
              placeholder="Type your answer..."
              className="flex-1 border rounded p-2"
            />
            <Button type="submit" size="sm">Send</Button>
          </form>
        </div>
      )}

      <div className="max-w-lg mx-auto mt-10">
        {/* <h1 className="text-xl font-bold mb-4">Upload Your Resume</h1> */}
        <ResumeUpload onExtract={handleExtract} />
      </div>
      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full p-8 rounded-lg flex-col flex items-start justify-start gap-6 shadow-md "
        >
          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel>Job Role / Job Position</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Input
                    className="h-12"
                    disabled={loading}
                    placeholder="eg:- Full Stack Developer"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel>Job Description</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Textarea
                    className="h-12"
                    disabled={loading}
                    placeholder="eg:- describle your job role"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="experience"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel>Years of Experience</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Input
                    type="number"
                    className="h-12"
                    disabled={loading}
                    placeholder="eg:- 5 Years"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="techStack"
            render={({ field }) => (
              <FormItem className="w-full space-y-4">
                <div className="w-full flex items-center justify-between">
                  <FormLabel>Tech Stacks</FormLabel>
                  <FormMessage className="text-sm" />
                </div>
                <FormControl>
                  <Textarea
                    className="h-12"
                    disabled={loading}
                    placeholder="eg:- React, Typescript..."
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="w-full flex items-center justify-end gap-6">
            <Button
              type="reset"
              size={"sm"}
              variant={"outline"}
              disabled={isSubmitting || loading}
              onClick={() => form.reset()}
            >
              Reset
            </Button>
            <Button
              type="submit"
              size={"sm"}
              disabled={isSubmitting || !isValid || loading}
            >
              {loading ? (
                <Loader className="text-gray-50 animate-spin" />
              ) : (
                actions
              )}
            </Button>
          </div>
        </form>
      </FormProvider>
      
    </div>
  );
};
