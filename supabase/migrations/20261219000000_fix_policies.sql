-- Without an UPDATE policy the image analysis was never saved.
CREATE POLICY "Users can update own health images"
  ON public.health_images FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Remove a user's reminders together with their account.
ALTER TABLE public.reminders
  ADD CONSTRAINT reminders_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
