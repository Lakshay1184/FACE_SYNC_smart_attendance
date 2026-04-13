import { useState } from 'react';
import type { FC } from 'react';
import { BackgroundSphere } from './BackgroundSphere';
import { SetupModal } from './SetupModal';
import { Building2, GraduationCap, ArrowLeft, Key, Mail } from 'lucide-react';
import { faceApi } from '../api';

interface LoginProps {
    onLoginSuccess: (type: 'student' | 'teacher', id: string, name: string) => void;
}

export const Login: FC<LoginProps> = ({ onLoginSuccess }) => {
    const [view, setView] = useState<'selection' | 'student-register' | 'student-login' | 'teacher-login'>('selection');

    if (view === 'student-register') {
        return (
            <>
                <BackgroundSphere />
                <SetupModal 
                    onComplete={(id, name) => onLoginSuccess('student', id, name)} 
                    onCancel={() => setView('selection')} 
                />
            </>
        );
    }

    if (view === 'student-login' || view === 'teacher-login') {
        const isStudent = view === 'student-login';
        return (
            <>
                <BackgroundSphere />
                <div className="fixed inset-0 flex items-center justify-center p-4 z-10 animate-in fade-in zoom-in duration-500">
                    <div className="glass-card w-full max-w-md rounded-[2.5rem] p-10 relative overflow-hidden group shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-primary/5 opacity-50 pointer-events-none" />
                        
                        <div className="text-center mb-10 relative z-10">
                            <div className={`w-20 h-20 ${isStudent ? 'bg-primary/20 border-primary/30' : 'bg-amber-500/20 border-amber-500/30'} border rounded-3xl flex items-center justify-center mx-auto mb-6 backdrop-blur-xl animate-pulse`}>
                                {isStudent ? <GraduationCap size={40} className="text-primary" /> : <Building2 size={40} className="text-amber-500" />}
                            </div>
                            <h2 className="text-3xl font-extrabold text-foreground tracking-tight">
                                {isStudent ? 'Student Login' : 'Teacher Portal'}
                            </h2>
                            <p className="text-muted-foreground mt-3 text-sm font-medium">
                                {isStudent ? 'Welcome back! Please enter your details.' : 'Authorized personnel only.'}
                            </p>
                        </div>

                        {isStudent ? (
                            <StudentLoginForm 
                                onLogin={(id, name) => onLoginSuccess('student', id, name)} 
                                onBack={() => setView('selection')} 
                            />
                        ) : (
                            <TeacherLoginForm 
                                onLogin={(id, name) => onLoginSuccess('teacher', id, name)} 
                                onBack={() => setView('selection')} 
                            />
                        )}
                        
                        {isStudent && (
                            <button 
                                onClick={() => setView('student-register')}
                                className="w-full mt-6 py-2 text-primary font-bold hover:underline transition-all text-sm"
                            >
                                Need to register your face?
                            </button>
                        )}
                    </div>
                </div>
            </>
        );
    }

    return (
        <div className="min-h-screen w-full relative flex items-center justify-center p-6 bg-[#030712]">
            <BackgroundSphere />
            
            <div className="relative z-10 w-full max-w-5xl">
                <div className="text-center mb-20 animate-in slide-in-from-top duration-1000">
                    <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter mb-8 italic">
                        FACE<span className="text-primary not-italic">SYNC</span>
                    </h1>
                    <div className="h-1 w-24 bg-primary mx-auto mb-8 rounded-full shadow-[0_0_20px_rgba(0,210,255,0.8)]" />
                    <p className="text-2xl text-white/60 max-w-2xl mx-auto font-medium leading-relaxed">
                        Experience the future of attendance with high-fidelity biometric recognition.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-10 max-w-4xl mx-auto">
                    {/* Student Card */}
                    <div className="group relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200" />
                        <button 
                            onClick={() => setView('student-login')}
                            className="relative w-full glass-card p-12 rounded-[2.5rem] text-center hover:bg-white/[0.08] transition-all duration-500 hover:-translate-y-2 flex flex-col items-center"
                        >
                            <div className="w-24 h-24 bg-primary/20 rounded-3xl flex items-center justify-center mb-8 backdrop-blur-xl border border-primary/30 group-hover:scale-110 transition-transform duration-500 shadow-xl">
                                <GraduationCap className="text-primary" size={48} />
                            </div>
                            <h3 className="text-3xl font-black text-white mb-4">Student</h3>
                            <p className="text-white/40 font-medium leading-relaxed mb-8">Access your dashboard via Email & Roll Number.</p>
                            <div className="px-8 py-3 bg-primary text-background rounded-full font-bold text-sm transform transition duration-500 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(0,210,255,0.4)]">
                                Enter Student Portal
                            </div>
                        </button>
                    </div>

                    {/* Teacher Card */}
                    <div className="group relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-orange-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200" />
                        <button 
                            onClick={() => setView('teacher-login')}
                            className="relative w-full glass-card p-12 rounded-[2.5rem] text-center hover:bg-white/[0.08] transition-all duration-500 hover:-translate-y-2 flex flex-col items-center"
                        >
                            <div className="w-24 h-24 bg-amber-500/20 rounded-3xl flex items-center justify-center mb-8 backdrop-blur-xl border border-amber-500/30 group-hover:scale-110 transition-transform duration-500 shadow-xl">
                                <Building2 className="text-amber-500" size={48} />
                            </div>
                            <h3 className="text-3xl font-black text-white mb-4">Teacher</h3>
                            <p className="text-white/40 font-medium leading-relaxed mb-8">Login with authorized credentials.</p>
                            <div className="px-8 py-3 bg-amber-500 text-background rounded-full font-bold text-sm transform transition duration-500 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(245,158,11,0.4)]">
                                Faculty Sign In
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StudentLoginForm: FC<{ onLogin: (id: string, name: string) => void, onBack: () => void }> = ({ onLogin, onBack }) => {
    const [credentials, setCredentials] = useState({ email: '', roll_number: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await faceApi.loginStudent(credentials.email, credentials.roll_number);
            onLogin(res.student.id, res.student.name);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 relative z-10 w-full animate-in slide-in-from-bottom duration-500">
            <div className="space-y-4">
                <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <input 
                        type="email"
                        required
                        className="w-full pl-12 pr-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 backdrop-blur-md transition-all placeholder:text-muted-foreground/50"
                        placeholder="Email Address"
                        value={credentials.email}
                        onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                    />
                </div>
                <div className="relative">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <input 
                        type="text"
                        required
                        className="w-full pl-12 pr-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 backdrop-blur-md transition-all placeholder:text-muted-foreground/50"
                        placeholder="Roll Number"
                        value={credentials.roll_number}
                        onChange={(e) => setCredentials({ ...credentials, roll_number: e.target.value })}
                    />
                </div>
            </div>
            
            {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive-foreground text-[13px] font-bold p-3 rounded-xl text-center">
                    {error}
                </div>
            )}

            <div className="flex flex-col gap-4">
                <button 
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-primary text-background rounded-2xl font-bold transition-all shadow-[0_0_20px_rgba(var(--primary),0.3)] hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                >
                    {loading ? 'Authenticating...' : 'Sign In'}
                </button>
                <button 
                    type="button" 
                    onClick={onBack}
                    className="flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground text-sm font-semibold transition-colors"
                >
                    <ArrowLeft size={16} /> Back to Selection
                </button>
            </div>
        </form>
    );
};

const TeacherLoginForm: FC<{ onLogin: (id: string, name: string) => void, onBack: () => void }> = ({ onLogin, onBack }) => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await faceApi.loginTeacher(email);
            onLogin(res.teacher.id, res.teacher.name);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 relative z-10 w-full animate-in slide-in-from-bottom duration-500">
            <div className="space-y-4">
                <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <input 
                        type="email"
                        required
                        className="w-full pl-12 pr-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 backdrop-blur-md transition-all placeholder:text-muted-foreground/50"
                        placeholder="Faculty Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
            </div>
            
            {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive-foreground text-[13px] font-bold p-3 rounded-xl text-center">
                    {error}
                </div>
            )}

            <div className="flex flex-col gap-4">
                <button 
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-amber-500 text-background rounded-2xl font-bold transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                >
                    {loading ? 'Verifying...' : 'Access Records'}
                </button>
                <button 
                    type="button" 
                    onClick={onBack}
                    className="flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground text-sm font-semibold transition-colors"
                >
                    <ArrowLeft size={16} /> Back to Selection
                </button>
            </div>
        </form>
    );
};

