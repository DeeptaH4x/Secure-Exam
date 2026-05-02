import { useState } from 'react';
import { useApp, Exam } from '@/context/AppContext';
import { Hammer, Plus, Trash2, Edit, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function ExamCreation() {
  const { exams, addExam, updateExam, deleteExam } = useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('60');
  const [questionText, setQuestionText] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = () => {
    if (!title.trim()) return;
    addExam({
      title,
      duration: parseInt(duration) || 60,
      questions: questionText.split('\n').filter(Boolean).map((q, i) => ({
        id: `q${Date.now()}_${i}`,
        text: q.trim(),
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correct: 0,
      })),
    });
    setTitle('');
    setDuration('60');
    setQuestionText('');
    setCreating(false);
  };

  const handleSave = (id: string) => {
    updateExam(id, { title });
    setEditing(null);
  };

  return (
    <div className="card-forest p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
            <Hammer className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h2 className="font-pixel text-sm text-accent">CRAFTING TABLE</h2>
            <p className="text-xs text-muted-foreground">Create & manage exams</p>
          </div>
        </div>
        {!creating && (
          <Button size="sm" onClick={() => setCreating(true)} className="gap-1 bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-3 h-3" /> New
          </Button>
        )}
      </div>

      {creating && (
        <div className="bg-muted/30 rounded-lg p-4 mb-4 space-y-3 border border-border">
          <Input placeholder="Exam Title" value={title} onChange={e => setTitle(e.target.value)} className="bg-background/50" />
          <Input placeholder="Duration (minutes)" type="number" value={duration} onChange={e => setDuration(e.target.value)} className="bg-background/50" />
          <Textarea placeholder="Questions (one per line)" value={questionText} onChange={e => setQuestionText(e.target.value)} className="bg-background/50 min-h-[80px]" />
          <div className="flex gap-2">
            <Button onClick={handleCreate} size="sm" className="gap-1 bg-primary text-primary-foreground hover:bg-primary/90">
              <Save className="w-3 h-3" /> Create
            </Button>
            <Button onClick={() => setCreating(false)} size="sm" variant="outline">Cancel</Button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {exams.map(exam => (
          <div key={exam.id} className="flex items-center justify-between p-3 rounded bg-background/30 border border-border/50">
            {editing === exam.id ? (
              <Input value={title} onChange={e => setTitle(e.target.value)} className="bg-background/50 mr-2" />
            ) : (
              <div>
                <p className="text-sm font-medium">{exam.title}</p>
                <p className="text-xs text-muted-foreground">{exam.duration}min · {exam.questions.length} questions</p>
              </div>
            )}
            <div className="flex gap-1 shrink-0">
              {editing === exam.id ? (
                <Button size="icon" variant="ghost" onClick={() => handleSave(exam.id)} className="h-8 w-8">
                  <Save className="w-3 h-3 text-primary" />
                </Button>
              ) : (
                <Button size="icon" variant="ghost" onClick={() => { setEditing(exam.id); setTitle(exam.title); }} className="h-8 w-8">
                  <Edit className="w-3 h-3" />
                </Button>
              )}
              <Button size="icon" variant="ghost" onClick={() => deleteExam(exam.id)} className="h-8 w-8 text-destructive hover:text-destructive">
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}
        {exams.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No exams created yet</p>}
      </div>
    </div>
  );
}
