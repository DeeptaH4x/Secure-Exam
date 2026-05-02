import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { initExamSession } from '@/lib/secureLogs';
import { readAttentionSummary } from '@/lib/attentionPrompts';
import { startAttentionPrompts, stopAttentionPrompts } from '@/lib/attentionPromptRuntime';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { BookOpen, Send } from 'lucide-react';

function attentionScorePercent(): number {
  const s = readAttentionSummary();
  if (s.totalPrompts === 0) return 100;
  return Math.round((s.success / s.totalPrompts) * 100);
}

export default function StudentExamSession() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const { exams, currentUser, addResult, fullscreenViolations, setIsFullscreen } = useApp();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const exam = useMemo(() => exams.find(e => e.id === examId), [exams, examId]);

  useLayoutEffect(() => {
    if (!exam || !currentUser) return;
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(() => {});
    } else {
      setIsFullscreen(true);
    }
  }, [exam?.id, currentUser?.id, setIsFullscreen]);

  useEffect(() => {
    if (!exam || !currentUser) return;
    initExamSession();
    startAttentionPrompts();
    return () => {
      stopAttentionPrompts();
    };
  }, [exam?.id, currentUser?.id]);

  if (!currentUser) return null;

  if (!exam) {
    return (
      <div className="card-forest p-6 max-w-lg">
        <p className="text-sm text-muted-foreground">Exam not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/')}>
          Back to dashboard
        </Button>
      </div>
    );
  }

  const handleSubmit = () => {
    if (submitted) return;
    let score = 0;
    exam.questions.forEach(q => {
      if (answers[q.id] === q.correct) score += 1;
    });
    stopAttentionPrompts();
    addResult({
      examId: exam.id,
      examTitle: exam.title,
      studentId: currentUser.id,
      studentName: currentUser.name,
      score,
      total: exam.questions.length,
      violations: fullscreenViolations,
      attentionScore: attentionScorePercent(),
    });
    setSubmitted(true);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl pb-24">
      <div className="card-forest p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="font-pixel text-[10px] text-primary">{exam.title.toUpperCase()}</h1>
            <p className="text-xs text-muted-foreground">
              {exam.questions.length} questions · {exam.duration} min suggested · Attention prompts may appear (top-right)
            </p>
          </div>
        </div>
        {!submitted && (
          <Button onClick={handleSubmit} className="gap-2 bg-primary text-primary-foreground shrink-0">
            <Send className="w-4 h-4" /> Submit exam
          </Button>
        )}
      </div>

      {submitted && (
        <div className="card-forest p-4 border-primary/30">
          <p className="font-pixel text-[10px] text-primary mb-1">SUBMITTED</p>
          <p className="text-sm text-muted-foreground">
            Your attempt is recorded. Return to the dashboard to see results and attention summary.
          </p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate('/')}>
            Back to dashboard
          </Button>
        </div>
      )}

      <div className="card-forest p-5 space-y-6">
        {exam.questions.map((q, idx) => (
          <div key={q.id} className="border-b border-border/40 pb-5 last:border-0 last:pb-0">
            <p className="text-sm font-medium text-foreground mb-3">
              {idx + 1}. {q.text}
            </p>
            <RadioGroup
              disabled={submitted}
              value={answers[q.id] !== undefined ? String(answers[q.id]) : ''}
              onValueChange={v => setAnswers(a => ({ ...a, [q.id]: parseInt(v, 10) }))}
              className="gap-2"
            >
              {q.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <RadioGroupItem value={String(i)} id={`${q.id}-opt-${i}`} />
                  <Label htmlFor={`${q.id}-opt-${i}`} className="text-sm font-normal cursor-pointer">
                    {opt}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        ))}
      </div>

      {!submitted && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[90] flex justify-center sm:justify-end pointer-events-none">
          <Button
            onClick={handleSubmit}
            className="pointer-events-auto gap-2 bg-primary text-primary-foreground shadow-lg"
          >
            <Send className="w-4 h-4" /> Submit exam
          </Button>
        </div>
      )}
    </div>
  );
}
