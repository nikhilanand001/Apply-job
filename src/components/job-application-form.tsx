"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formSchema, type FormSchema } from "@/lib/schema";
import { parseResume } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Loader2, Upload, User, Mail, Phone, MapPin, GraduationCap, Briefcase, Trash2, Plus, PartyPopper, AlertTriangle, FileText, CheckCircle } from "lucide-react";

const SparkIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M12 2.75L13.815 9.185L20.25 11L13.815 12.815L12 19.25L10.185 12.815L3.75 11L10.185 9.185L12 2.75Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M5.25 17.25L6.06 15.94L7.5 15.75L6.06 15.56L5.25 14.25L4.44 15.56L3 15.75L4.44 15.94L5.25 17.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M18.75 8.25L19.56 6.94L21 6.75L19.56 6.56L18.75 5.25L17.94 6.56L16.5 6.75L17.94 6.94L18.75 8.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);


export default function JobApplicationForm() {
    const [submissionState, setSubmissionState] = useState<"idle" | "submitting" | "success" | "error">("idle");
    const [isParsing, startTransition] = useTransition();
    const { toast } = useToast();

    const form = useForm<FormSchema>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            address: "",
            education: [{ institution: "", degree: "", graduationDate: "" }],
            experience: [],
            skills: "",
        },
    });

    const { fields: eduFields, append: appendEdu, remove: removeEdu } = useFieldArray({
        control: form.control,
        name: "education",
    });

    const { fields: expFields, append: appendExp, remove: removeExp } = useFieldArray({
        control: form.control,
        name: "experience",
    });

    const handleResumeUpload = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        startTransition(async () => {
            try {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = async () => {
                    const dataUri = reader.result as string;
                    const result = await parseResume({ resumeDataUri: dataUri });

                    const currentResume = form.getValues('resume');
                    form.reset({
                        name: result.personalInformation.name,
                        email: result.personalInformation.email,
                        phone: result.personalInformation.phone,
                        address: result.personalInformation.address,
                        education: result.educationDetails,
                        experience: result.workExperience,
                        skills: result.skills.join(", "),
                        resume: currentResume,
                    });
                    
                    toast({
                      title: "Resume Parsed!",
                      description: "Your information has been pre-filled.",
                      className: "bg-green-100 dark:bg-green-900 border-green-400 dark:border-green-600",
                    });
                };
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Uh oh! Something went wrong.",
                    description: "There was a problem parsing your resume. Please fill the form manually.",
                });
            }
        });
    };

    const onSubmit = async (data: FormSchema) => {
        setSubmissionState("submitting");
        console.log("Form data submitted:", data);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        setSubmissionState("success");
    };

    if (submissionState === "success") {
        return (
            <div className="flex min-h-[80vh] items-center justify-center">
                <Card className="w-full max-w-2xl text-center">
                    <CardHeader>
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                           <PartyPopper className="h-6 w-6 text-green-600" />
                        </div>
                        <CardTitle className="mt-4">Application Submitted!</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CardDescription>
                            Thank you for applying. We have received your application and will get back to you soon if your profile matches our requirements.
                        </CardDescription>
                        <Button onClick={() => window.location.reload()} className="mt-6">Submit another application</Button>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto max-w-4xl py-12">
            {isParsing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <p className="text-lg font-medium text-foreground">Parsing your resume...</p>
                    </div>
                </div>
            )}
            <div className="flex items-center gap-3 mb-8">
                <SparkIcon className="w-10 h-10 text-primary"/>
                <h1 className="text-4xl font-bold tracking-tight text-foreground">JobSpark</h1>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Get Started</CardTitle>
                            <CardDescription>Upload your resume to automatically fill in your details.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <FormField
                                control={form.control}
                                name="resume"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="flex items-center gap-2 cursor-pointer text-lg"><FileText className="w-5 h-5" />Resume</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Input 
                                                    id="resume-upload" 
                                                    type="file" 
                                                    accept=".pdf" 
                                                    className="w-full h-12 pl-12 pr-4 text-base"
                                                    onChange={(e) => {
                                                        field.onChange(e.target.files);
                                                        handleResumeUpload(e);
                                                    }}
                                                />
                                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                                    <Upload className="w-6 h-6 text-muted-foreground" />
                                                </div>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><User />Personal Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={form.control} name="name" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="email" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl><Input placeholder="john.doe@email.com" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <FormField control={form.control} name="phone" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone</FormLabel>
                                        <FormControl><Input placeholder="(123) 456-7890" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="address" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Address</FormLabel>
                                        <FormControl><Input placeholder="123 Main St, Anytown, USA" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                           </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><GraduationCap />Education Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {eduFields.map((field, index) => (
                                <div key={field.id} className="p-4 border rounded-lg relative space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField control={form.control} name={`education.${index}.institution`} render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Institution</FormLabel>
                                                <FormControl><Input placeholder="University of Example" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`education.${index}.degree`} render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Degree</FormLabel>
                                                <FormControl><Input placeholder="B.S. in Computer Science" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                    </div>
                                    <FormField control={form.control} name={`education.${index}.graduationDate`} render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Graduation Date</FormLabel>
                                            <FormControl><Input placeholder="May 2024" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                    {eduFields.length > 1 && (
                                        <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeEdu(index)}>
                                            <Trash2 className="w-4 h-4 text-destructive" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                            <Button type="button" variant="outline" onClick={() => appendEdu({ institution: "", degree: "", graduationDate: "" })}>
                                <Plus className="mr-2 h-4 w-4" /> Add Education
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Briefcase />Work Experience</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {expFields.map((field, index) => (
                                <div key={field.id} className="p-4 border rounded-lg relative space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField control={form.control} name={`experience.${index}.company`} render={({ field }) => (
                                            <FormItem><FormLabel>Company</FormLabel><FormControl><Input placeholder="Tech Corp" {...field} /></FormControl><FormMessage /></FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`experience.${index}.position`} render={({ field }) => (
                                            <FormItem><FormLabel>Position</FormLabel><FormControl><Input placeholder="Software Engineer" {...field} /></FormControl><FormMessage /></FormItem>
                                        )}/>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField control={form.control} name={`experience.${index}.startDate`} render={({ field }) => (
                                            <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input placeholder="Jan 2022" {...field} /></FormControl><FormMessage /></FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`experience.${index}.endDate`} render={({ field }) => (
                                            <FormItem><FormLabel>End Date</FormLabel><FormControl><Input placeholder="Present" {...field} /></FormControl><FormMessage /></FormItem>
                                        )}/>
                                    </div>
                                    <FormField control={form.control} name={`experience.${index}.responsibilities`} render={({ field }) => (
                                        <FormItem><FormLabel>Responsibilities</FormLabel><FormControl><Textarea placeholder="Developed new features..." {...field} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeExp(index)}>
                                        <Trash2 className="w-4 h-4 text-destructive" />
                                    </Button>
                                </div>
                            ))}
                            <Button type="button" variant="outline" onClick={() => appendExp({ company: "", position: "", startDate: "", endDate: "", responsibilities: "" })}>
                                <Plus className="mr-2 h-4 w-4" /> Add Experience
                            </Button>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle>Skills</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <FormField control={form.control} name="skills" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>List your skills (comma separated)</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="React, TypeScript, Node.js..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </CardContent>
                    </Card>
                    
                    <Separator />

                    <div className="flex justify-end">
                        <Button type="submit" size="lg" disabled={submissionState === 'submitting' || isParsing}>
                            {submissionState === 'submitting' ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...
                                </>
                            ) : (
                                "Submit Application"
                            )}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}
