import React from 'react';
import { ArrowRight, CheckCircle2, CircleHelp, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Navbar } from '../../components/marketing/Navbar';
import { Footer } from '../../components/marketing/Footer';
import { Button } from '../../components/ui/Button';
import { useRouter } from '../../context/RouterContext';

export const LandingPage: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <div className="min-h-screen bg-void-bg text-void-text">
      <Navbar />
      <main>
        <section className="border-b border-void-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28">
            <div className="max-w-3xl space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-void-border bg-void-card px-3 py-1.5 text-[11px] font-mono text-void-silver">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                DATA ERASURE VERIFICATION
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight text-void-white">
                Know whether deleted data is really gone.
              </h1>
              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-void-subtext">
                VOIDENCE checks configured systems for residual data after a deletion request. It provides clear results and evidence, without pretending that a deletion happened if the checks were not completed.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => navigate('/login')}>Get Started</Button>
                <Button variant="secondary" size="lg" onClick={() => navigate('/how-it-works')}>Learn How It Works</Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-void-border bg-void-sidebar/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="grid gap-8 md:grid-cols-3">
              {[
                ['1', 'Register an asset', 'Identify the data or storage asset you want to evaluate.'],
                ['2', 'Request verification', 'Choose the configured checks and provide a clear reason.'],
                ['3', 'Review the evidence', 'See a plain-English result, limitations, and next action.'],
              ].map(([number, title, description]) => (
                <div key={number} className="flex gap-4">
                  <div className="w-8 h-8 rounded-md border border-void-border bg-void-card flex items-center justify-center text-xs font-mono text-void-silver shrink-0">{number}</div>
                  <div><h2 className="font-display text-sm font-semibold text-void-white">{title}</h2><p className="mt-1 text-xs leading-relaxed text-void-subtext">{description}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-void-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-mono uppercase tracking-wider text-void-silver">Why VOIDENCE</p>
                <h2 className="font-display text-3xl font-bold text-void-white">Evidence instead of assumptions.</h2>
              </div>
              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
                {[
                  ['Clear results', 'Understand Verified, Failed, Pending, and Requires Review outcomes.'],
                  ['Account isolation', 'Each user can access only their own workspace and records.'],
                  ['Measured checks', 'Only configured and executed verification methods are reported.'],
                  ['Privacy-first', 'Passwords and verification codes are protected on the backend.'],
                ].map(([title, description]) => (
                  <div key={title} className="rounded-lg border border-void-border bg-void-card p-5">
                    <div className="flex items-center gap-2 text-sm font-medium text-void-white"><CheckCircle2 className="w-4 h-4 text-emerald-400" />{title}</div>
                    <p className="mt-2 text-xs leading-relaxed text-void-subtext">{description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-void-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid gap-8 lg:grid-cols-12 items-start">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2 text-emerald-400"><LockKeyhole className="w-4 h-4" /><span className="text-xs font-mono uppercase tracking-wider">Security & privacy</span></div>
                <h2 className="mt-3 font-display text-2xl font-bold text-void-white">Built for controlled use.</h2>
              </div>
              <div className="lg:col-span-8 text-sm leading-relaxed text-void-subtext">
                VOIDENCE uses verified account access, server-side authorization, protected sessions, and an audit trail for important operations. Provider credentials stay on the server. Verification results are never presented as successful unless the corresponding checks actually run.
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-void-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center"><CircleHelp className="w-5 h-5 mx-auto text-void-silver" /><h2 className="mt-3 font-display text-2xl font-bold text-void-white">Frequently asked questions</h2></div>
            <div className="mt-8 divide-y divide-void-border rounded-lg border border-void-border bg-void-card px-5">
              {[
                ['Does VOIDENCE prove physical erasure?', 'No. It verifies configured data locations and retrieval paths that can be inspected by the system. Physical media behavior requires additional evidence and authorized processes.'],
                ['Can I start with no technical knowledge?', 'Yes. The guided verification workflow explains each step and only asks for the required asset and purpose information.'],
                ['What happens if a check cannot finish?', 'VOIDENCE reports Pending or Requires Review rather than showing a successful verification.'],
              ].map(([question, answer]) => (
                <details key={question} className="group py-5"><summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-sm font-medium text-void-white">{question}<span className="text-void-muted">+</span></summary><p className="mt-3 pr-8 text-xs leading-relaxed text-void-subtext">{answer}</p></details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
