import React, { useState } from 'react';
import type { UserProfile } from '../types';
import { PROFILE_QUESTIONS } from '../constants';

interface ProfileModalProps {
  initialProfile: UserProfile;
  onSave: (profile: UserProfile) => void;
  onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ initialProfile, onSave, onClose }) => {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof UserProfile, value: string) => {
     setProfile(prev => ({ ...prev, [name]: value as any }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(profile);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-slate-800 p-6 rounded-2xl shadow-2xl border border-purple-500 text-left transform scale-100 animate-slide-up overflow-y-auto max-h-[90vh]">
        <h2 className="font-orbitron text-2xl font-bold text-purple-400 mb-2">Dein Spieler-Profil</h2>
        <p className="text-slate-400 mb-6">Erzähle dem GameMaster etwas über dich, um personalisierte Quests zu erhalten.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">{PROFILE_QUESTIONS.profession}</label>
            <input type="text" name="profession" value={profile.profession} onChange={handleChange} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-purple-500 focus:border-purple-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">{PROFILE_QUESTIONS.hobbies}</label>
            <textarea name="hobbies" value={profile.hobbies} onChange={handleChange} rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-purple-500 focus:border-purple-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">{PROFILE_QUESTIONS.challenges}</label>
            <textarea name="challenges" value={profile.challenges} onChange={handleChange} rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-purple-500 focus:border-purple-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">{PROFILE_QUESTIONS.improvements}</label>
            <textarea name="improvements" value={profile.improvements} onChange={handleChange} rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-purple-500 focus:border-purple-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">{PROFILE_QUESTIONS.energySources}</label>
            <textarea name="energySources" value={profile.energySources} onChange={handleChange} rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-purple-500 focus:border-purple-500" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">{PROFILE_QUESTIONS.motivationType}</label>
                <div className="flex gap-2">
                    {(['Druck', 'Freiheit'] as const).map(option => (
                        <button key={option} type="button" onClick={() => handleSelectChange('motivationType', option)} className={`flex-1 p-2 rounded-md text-sm transition ${profile.motivationType === option ? 'bg-purple-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>{option}</button>
                    ))}
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">{PROFILE_QUESTIONS.taskPreference}</label>
                <div className="flex gap-2">
                     {(['Körperlich', 'Mental', 'Kreativ'] as const).map(option => (
                        <button key={option} type="button" onClick={() => handleSelectChange('taskPreference', option)} className={`flex-1 p-2 rounded-md text-sm transition ${profile.taskPreference === option ? 'bg-purple-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>{option}</button>
                    ))}
                </div>
            </div>
          </div>
          
          <div className="flex justify-end items-center space-x-4 pt-4">
              <button type="button" onClick={onClose} className="px-6 py-2 bg-slate-600 text-white font-bold rounded-lg hover:bg-slate-500 transition-all">
                Schließen
              </button>
            <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-500 transition-all">
              Profil Speichern
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileModal;