import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon, Plus, Trash2, Bell } from 'lucide-react';
import { toast } from 'sonner';

interface Reminder {
  id: string;
  title: string;
  reminder_date: string;
  created_at: string;
}

interface RemindersProps {
  userId: string;
}

const Reminders = ({ userId }: RemindersProps) => {
  const { t } = useTranslation();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [reminderDate, setReminderDate] = useState<Date>();
  const [reminderTime, setReminderTime] = useState('12:00');
  const lastCheck = useRef(new Date(Date.now() - 60000));

  useEffect(() => {
    loadReminders();
    
    // Check for due reminders every minute
    const interval = setInterval(checkReminders, 60000);
    checkReminders(); // Check immediately
    
    return () => clearInterval(interval);
  }, [userId]);

  const loadReminders = async () => {
    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .order('reminder_date', { ascending: true });

    if (error) {
      toast.error('Failed to load reminders');
      return;
    }

    setReminders(data || []);
  };

  const checkReminders = async () => {
    const now = new Date();
    const { data } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .gt('reminder_date', lastCheck.current.toISOString())
      .lte('reminder_date', now.toISOString());
    lastCheck.current = now;

    if (data && data.length > 0) {
      data.forEach((reminder) => {
        toast.success(`Reminder: ${reminder.title}`, {
          icon: <Bell className="h-4 w-4" />,
        });
      });
    }
  };

  const handleAddReminder = async () => {
    if (!title || !reminderDate) {
      toast.error('Please fill in all fields');
      return;
    }

    const [hours, minutes] = reminderTime.split(':');
    const dateTime = new Date(reminderDate);
    dateTime.setHours(parseInt(hours), parseInt(minutes));

    const { error } = await supabase
      .from('reminders')
      .insert({
        user_id: userId,
        title,
        reminder_date: dateTime.toISOString(),
      });

    if (error) {
      toast.error('Failed to add reminder');
      return;
    }

    toast.success('Reminder added successfully');
    setTitle('');
    setReminderDate(undefined);
    setReminderTime('12:00');
    setIsDialogOpen(false);
    loadReminders();
  };

  const handleDeleteReminder = async (id: string) => {
    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to delete reminder');
      return;
    }

    toast.success('Reminder deleted');
    loadReminders();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t('reminders')}</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t('addReminder')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('addReminder')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">{t('reminderTitle')}</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('reminderTitle')}
                />
              </div>
              <div>
                <Label>{t('reminderDate')}</Label>
                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {reminderDate ? format(reminderDate, 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={reminderDate}
                        onSelect={setReminderDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <Input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="w-32"
                  />
                </div>
              </div>
              <Button onClick={handleAddReminder} className="w-full">
                {t('save')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {reminders.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">{t('noReminders')}</p>
            </CardContent>
          </Card>
        ) : (
          reminders.map((reminder) => (
            <Card key={reminder.id}>
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    {reminder.title}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteReminder(reminder.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(reminder.reminder_date), 'PPP p')}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default Reminders;
