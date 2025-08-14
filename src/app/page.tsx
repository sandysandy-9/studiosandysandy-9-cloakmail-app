"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Copy, Mail, Shield, Clock, RefreshCw, AlertTriangle, ShieldCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { runPhishingDetection } from "./actions";
import type { DetectPhishingOutput } from "@/ai/flows/detect-phishing";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/icons";
import { Separator } from "@/components/ui/separator";

const EMAIL_LIFESPAN_MINUTES = 5;

interface Email {
  id: string;
  sender: string;
  subject: string;
  body: string;
  timestamp: Date;
  isPhishingAttempt: boolean;
}

const MOCK_EMAILS: Omit<Email, "id" | "timestamp">[] = [
  { sender: 'support@yourbank.com', subject: 'Login Verification', body: 'Your verification code is 843-219. It will expire in 10 minutes.', isPhishingAttempt: false },
  { sender: 'alert@megacorp.dev', subject: 'Your new confirmation code', body: 'Please use code 112-358 to confirm your identity.', isPhishingAttempt: false },
  { sender: 'verify@streamify.tv', subject: '752-921 is your code', body: 'Here is your verification code for Streamify: 752-921.', isPhishingAttempt: false },
  { sender: 'security@paypai.co', subject: 'URGENT: Account Suspension Notice', body: 'We have detected suspicious activity on your account. Please click here http://bit.ly/not-real-link to verify your information or your account will be locked.', isPhishingAttempt: true },
  { sender: 'rewards@super-deals.net', subject: 'You have won a prize!', body: 'Congratulations! You have been selected to win a free gift card. Claim your prize now by providing your details at: www.get-free-stuff.biz', isPhishingAttempt: true },
  { sender: 'admin@yourcloud.com', subject: 'Storage Full', body: 'Your cloud storage is almost full. Upgrade now to get more space!', isPhishingAttempt: false },
];

export default function Home() {
  const [generatedEmail, setGeneratedEmail] = useState<string | null>(null);
  const [domains] = useState([
    "@cloak.work",
    "@ghost.email",
    "@secret.in",
    "@hideout.io",
    "@mask.net",
    "@stealth.co"
  ]);
  const [selectedDomain, setSelectedDomain] = useState(domains[0]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [inbox, setInbox] = useState<Email[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [phishingResult, setPhishingResult] = useState<DetectPhishingOutput | null>(null);
  const [isCheckingPhishing, setIsCheckingPhishing] = useState(false);

  const { toast } = useToast();

  const generateRandomString = (length: number) => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleGenerateEmail = useCallback(() => {
    const newEmail = `${generateRandomString(10)}${selectedDomain}`;
    setGeneratedEmail(newEmail);
    setTimeLeft(EMAIL_LIFESPAN_MINUTES * 60);
    setInbox([]);
    setSelectedEmail(null);
    setPhishingResult(null);
    toast({
      title: "Email Generated!",
      description: "You can now use this temporary email address.",
    });
  }, [selectedDomain, toast]);

  const handleCopyToClipboard = () => {
    if (!generatedEmail) return;
    navigator.clipboard.writeText(generatedEmail);
    toast({
      title: "Copied to Clipboard",
      description: generatedEmail,
    });
  };

  const handlePhishingCheck = async () => {
    if (!selectedEmail) return;
    setIsCheckingPhishing(true);
    setPhishingResult(null);
    const result = await runPhishingDetection(selectedEmail.body);
    setPhishingResult(result);
    setIsCheckingPhishing(false);
  };
  
  useEffect(() => {
    if (!generatedEmail) return;

    const emailArrivalInterval = setInterval(() => {
        setInbox(prevInbox => {
            if (prevInbox.length >= 5) {
                clearInterval(emailArrivalInterval);
                return prevInbox;
            }
            const mockEmail = MOCK_EMAILS[Math.floor(Math.random() * MOCK_EMAILS.length)];
            const newEmail: Email = {
                ...mockEmail,
                id: generateRandomString(10),
                timestamp: new Date(),
            };
            return [newEmail, ...prevInbox];
        });
    }, 8000);
    
    return () => clearInterval(emailArrivalInterval);
  }, [generatedEmail]);


  useEffect(() => {
    if (timeLeft <= 0) {
      if (generatedEmail) {
        setGeneratedEmail(null);
        setInbox([]);
        setSelectedEmail(null);
        setPhishingResult(null);
         toast({
          title: "Email Expired",
          description: "The temporary email address has been deleted.",
          variant: "destructive",
        });
      }
      return;
    }

    const timerInterval = setInterval(() => {
      setTimeLeft(prevTime => prevTime - 1);
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [timeLeft, generatedEmail, toast]);

  const timerDisplay = useMemo(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }, [timeLeft]);

  return (
    <div className="min-h-screen w-full bg-background text-foreground p-4 sm:p-6 lg:p-8">
      <header className="flex items-center gap-3 mb-8">
        <Logo className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">CloakMail</h1>
      </header>
      
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-8">
          <Card className="bg-card/50 backdrop-blur-lg border border-white/10">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-6 h-6 text-primary" />
                  Your Temporary Email
                </CardTitle>
                {generatedEmail && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
                    <Clock className="w-4 h-4" />
                    <span>{timerDisplay}</span>
                  </div>
                )}
              </div>
              <CardDescription>
                Generate a secure, temporary email. Emails expire in {EMAIL_LIFESPAN_MINUTES} minutes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Domain</label>
                <Select value={selectedDomain} onValueChange={setSelectedDomain} disabled={!!generatedEmail}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a domain" />
                  </SelectTrigger>
                  <SelectContent>
                    {domains.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {generatedEmail ? (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-md border">
                  <span className="font-mono text-primary flex-grow truncate">{generatedEmail}</span>
                  <Button variant="ghost" size="icon" onClick={handleCopyToClipboard}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-center h-12 bg-muted/50 rounded-md border border-dashed">
                  <p className="text-muted-foreground">Click generate to create an email</p>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button onClick={handleGenerateEmail} className="w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                {generatedEmail ? "Generate New Address" : "Generate Email Address"}
              </Button>
            </CardFooter>
          </Card>

          <Card className="bg-card/50 backdrop-blur-lg border border-white/10">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Shield className="w-6 h-6 text-accent" />
                    Inbox
                </CardTitle>
                 <CardDescription>
                    Emails received at your temporary address will appear here.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-3 h-80 overflow-y-auto pr-2">
                    {generatedEmail ? (
                        inbox.length > 0 ? (
                            inbox.map(email => (
                                <button key={email.id} onClick={() => { setSelectedEmail(email); setPhishingResult(null); }} className={`w-full text-left p-3 rounded-lg border transition-colors ${selectedEmail?.id === email.id ? 'bg-primary/20 border-primary' : 'bg-muted/50 hover:bg-muted'}`}>
                                    <div className="flex justify-between items-start">
                                        <p className="font-semibold truncate">{email.sender}</p>
                                        {email.isPhishingAttempt && <Badge variant="destructive">Phishing</Badge>}
                                    </div>
                                    <p className="text-sm text-muted-foreground truncate">{email.subject}</p>
                                </button>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                <Mail className="w-12 h-12 mb-4" />
                                <p>Waiting for emails...</p>
                            </div>
                        )
                    ) : (
                       <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                           <p>Generate an email to start receiving mail.</p>
                       </div> 
                    )}
                </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
            <Card className="bg-card/50 backdrop-blur-lg border border-white/10 min-h-[40rem]">
                <CardHeader>
                    <CardTitle>Email Details</CardTitle>
                    <CardDescription>
                        View email content and run AI-powered phishing scan.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {selectedEmail ? (
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground">From</p>
                                <p>{selectedEmail.sender}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Subject</p>
                                <p>{selectedEmail.subject}</p>
                            </div>
                            <Separator />
                            <div className="bg-muted/50 p-4 rounded-md h-40 overflow-y-auto">
                                <p className="whitespace-pre-wrap font-mono text-sm">{selectedEmail.body}</p>
                            </div>
                            <Button onClick={handlePhishingCheck} disabled={isCheckingPhishing} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                                {isCheckingPhishing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                                {isCheckingPhishing ? 'Analyzing...' : 'Check for Phishing'}
                            </Button>
                            
                            {phishingResult && (
                                <Alert variant={phishingResult.isPhishing ? "destructive" : "default"} className={phishingResult.isPhishing ? "border-destructive" : "border-accent"}>
                                    {phishingResult.isPhishing ? <AlertTriangle className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4 text-accent" />}
                                    <AlertTitle>{phishingResult.isPhishing ? 'Potential Phishing Attempt' : 'Looks Safe'}</AlertTitle>
                                    <AlertDescription className="space-y-2">
                                        <p>{phishingResult.reason}</p>
                                        <div className="flex items-center gap-2 text-xs">
                                            <span>Confidence:</span>
                                            <Progress value={phishingResult.confidenceScore * 100} className={`h-2 ${phishingResult.isPhishing ? '[&>div]:bg-destructive' : '[&>div]:bg-accent'}`} />
                                            <span>{(phishingResult.confidenceScore * 100).toFixed(0)}%</span>
                                        </div>
                                    </AlertDescription>
                                </Alert>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
                            <Mail className="w-12 h-12 mb-4" />
                            <p className="font-semibold">No Email Selected</p>
                            <p>Select an email from the inbox to view its details.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
