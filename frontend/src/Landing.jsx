import { useEffect, useState } from "react";
import battleRopesImage from "./assets/fitgenai-battle-ropes.png";
import teamGymBanner from "./assets/team/team-gym-banner.png";
import trainerSandra from "./assets/team/trainer-sandra.png";
import trainerChristian from "./assets/team/trainer-christian.png";
import freeTrialGroup from "./assets/free-trial-group-training.png";
import trainerDominic from "./assets/team/trainer-dominic.png";
import trainerMarcus from "./assets/team/trainer-marcus.png";
import trainerJayson from "./assets/team/trainer-jayson.png";
import trainerElena from "./assets/team/trainer-elena.png";
import trainerAvery from "./assets/team/trainer-avery.png";
import "./landing.css";

function Brand() {
  return (
    <a className="site-brand" href="#home" aria-label="FitGenAI home">
      <span className="site-brand__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M6 7v10M18 7v10M3.5 9.5v5M20.5 9.5v5M6 12h12" />
        </svg>
      </span>
      <span>fitgenai.</span>
    </a>
  );
}

function Arrow({ diagonal = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d={diagonal ? "M7 17 17 7M7 7h10v10" : "M4 12h15m-6-6 6 6-6 6"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BenefitIcon({ type }) {
  const paths = {
    trainers: <><path d="M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10" /></>,
    facility: <><path d="M4 20h16M6 20V6l6-3 6 3v14M9 9h1m4 0h1M9 13h1m4 0h1M10 20v-3h4v3" /></>,
    access: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2M18.5 4.5l2 2" /></>,
    contracts: <><path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 16h2m3 0 1 2 2-4" /></>,
  };

  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[type]}</svg>;
}

const benefits = [
  { icon: "trainers", title: "EXPERT ELITE TRAINERS", text: "Our certified personal coaches design tailored workout strategies to help you build lasting strength." },
  { icon: "facility", title: "PREMIUM MODERN FACILITY", text: "Train with modern strength and cardio equipment in a clean, welcoming space." },
  { icon: "access", title: "24/7 TOTAL ACCESS", text: "Enjoy a flexible routine with gym access when it works for your schedule." },
  { icon: "contracts", title: "NO LOCK-IN CONTRACTS", text: "Choose a membership that fits you, with flexible plans and clear pricing." },
];

const classPrograms = [
  [
    { title: "Elite bodybuilding", tag: "01 / STRENGTH", text: "Master precise lifting techniques and build strength with focused coaching.", image: "https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=1000&q=90" },
    { title: "Power HIIT circuit", tag: "02 / CONDITIONING", text: "Torch calories and build endurance with a fast-paced group workout.", image: "https://images.unsplash.com/photo-1646072508214-b88d6b1677c3?auto=format&fit=crop&w=1000&q=90" },
    { title: "Full body fusion", tag: "03 / ALL LEVELS", text: "Mix strength, movement and cardio in one balanced training session.", image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=1000&q=90" },
  ],
  [
    { title: "Zen mobility & yoga", tag: "04 / MOBILITY", text: "Build flexibility, balance and focus with an energizing yoga session.", image: "https://images.unsplash.com/photo-1634069709150-07e399147385?auto=format&fit=crop&w=1000&q=90" },
    { title: "Core strength pilates", tag: "05 / CORE", text: "Strengthen your core and improve stability with guided Pilates work.", image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=90" },
    { title: "Athletic conditioning", tag: "06 / PERFORMANCE", text: "Improve speed, stamina and movement with an all-levels conditioning class.", image: "https://images.unsplash.com/photo-1639653818751-5bf4ea5f886d?auto=format&fit=crop&w=1000&q=90" },
  ],
];

const trainers = [
  { name: "Christian Grant", role: "PERSONAL FITNESS TRAINER", image: trainerChristian },
  { name: "Sandra Lee", role: "YOGA & PILATES TRAINER", image: trainerSandra },
  { name: "Dominic Cross", role: "BODYBUILDING INSTRUCTOR", image: trainerDominic },
  { name: "Elena Rostova", role: "NUTRITION & DIET CONSULTANT", image: trainerElena },
  { name: "Jayson Briggs", role: "CROSSFIT SPECIALIST", image: trainerJayson },
  { name: "Marcus Vance", role: "HEAD STRENGTH COACH", image: trainerMarcus },
  { name: "Avery Stone", role: "ATHLETIC PERFORMANCE COACH", image: trainerAvery },
];

const fitnessArticles = [
  { category: "FLEXIBILITY TRAINING", title: "Mobility restoration and deep flexibility", image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=85", intro: "A practical guide to moving with more freedom, reducing stiffness, and building flexibility you can use in training and daily life.", sections: [{ heading: "Start with the joints you use", text: "Spend a few minutes moving the hips, ankles, shoulders, and upper back through comfortable ranges before you load them. Controlled circles, leg swings, and thoracic rotations are simple ways to prepare." }, { heading: "Build range gradually", text: "Use steady stretches after training or in a separate mobility session. Ease into each position, breathe normally, and stop before sharp pain. Small, consistent sessions usually work better than forcing a deep stretch once in a while." }, { heading: "Make it part of your routine", text: "Pair a short mobility sequence with a regular habit, such as your warm-up or evening wind-down. If a movement causes pain or you have an injury, ask a qualified coach or health professional for guidance." }], takeaway: "Move slowly, stay within a comfortable range, and repeat your mobility work consistently." },
  { category: "MUSCLE BUILDING", title: "Skinny to muscle blueprint for beginners", image: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=900&q=85", intro: "A beginner-friendly framework for gaining strength and muscle with patient training, enough food, and measurable progress.", sections: [{ heading: "Learn the basic patterns", text: "Build your plan around a squat, hinge, push, pull, and carry. Start with weights you can control, use a repeatable range of motion, and ask a coach to check your technique." }, { heading: "Progress in small steps", text: "Record your sets, reps, and load. When you can complete the top of your target rep range with steady form, increase the weight a little or add a rep. Avoid changing everything at once." }, { heading: "Support training with recovery", text: "Eat regular balanced meals with a protein source, carbohydrates, and a variety of foods. Sleep and rest days matter too. Body changes take time, so focus on a sustainable routine instead of quick fixes." }], takeaway: "Consistency, good form, gradual progression, and recovery form a strong foundation for beginners." },
  { category: "BODYBUILDING", title: "Building an elite physique from scratch", image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=85", intro: "A long-term approach to physique training that combines balanced programming, sound technique, and recovery.", sections: [{ heading: "Train the whole body", text: "Choose exercises that cover the major muscle groups and movement patterns. A full-body routine or a simple upper/lower split can both work; pick a schedule you can follow consistently." }, { heading: "Make quality reps count", text: "Use a controlled pace and a comfortable range of motion. Most working sets should feel challenging while leaving enough control to keep technique steady. Add volume or load gradually rather than chasing fatigue every session." }, { heading: "Review and adjust", text: "Keep a training log and review it every few weeks. If performance, motivation, or recovery is slipping, reduce workload or take more rest. There is no single ideal physique standard—set goals that are personal and healthy for you." }], takeaway: "Build your process first: balanced training, patient progression, and recovery." },
  { category: "ELITE BODYBUILDING", title: "90-day full body transformation", image: "https://images.unsplash.com/photo-1533560904424-a0c61dc306fc?auto=format&fit=crop&w=900&q=85", intro: "Use a 90-day block to establish habits and track strength, energy, and consistency. A three-month plan is a useful checkpoint, not a promise of a particular body change.", sections: [{ heading: "Weeks 1–4: set your baseline", text: "Choose a manageable weekly schedule, learn your exercises, and record your starting weights and reps. Keep sessions repeatable and leave room to recover." }, { heading: "Weeks 5–8: progress steadily", text: "Continue the same core movements and make small increases when your form is solid. Track attendance and how you feel, not just scale weight." }, { heading: "Weeks 9–12: review the work", text: "Compare your training log with your baseline. Celebrate improvements in strength or consistency and choose one or two adjustments for the next training block. Avoid crash diets or excessive exercise." }], takeaway: "Use the 90 days to create a healthy routine you can keep beyond the challenge." },
  { category: "ADVANCED CARDIO TRAINING", title: "Cardio endurance and stamina boost", image: "https://images.unsplash.com/photo-1534367610401-9f5ed68180aa?auto=format&fit=crop&w=900&q=85", intro: "Improve aerobic fitness with a mix of comfortable steady sessions and carefully paced faster efforts.", sections: [{ heading: "Build an easy base", text: "Begin with a pace where you can speak in short sentences. Walking, cycling, rowing, or an elliptical session all count. Add time gradually as your fitness and recovery allow." }, { heading: "Add intervals with care", text: "After a warm-up, alternate brief quicker efforts with easier recovery periods. Keep the hard portions controlled rather than all-out, and limit interval sessions so you can recover between them." }, { heading: "Track more than speed", text: "Notice how long you can move comfortably, how quickly breathing settles, and whether the same route or workout feels easier. Rest, hydration, and a gradual build help keep the plan sustainable." }], takeaway: "Most cardio should feel manageable; use faster intervals sparingly and recover well." },
  { category: "BOXING TRAINING", title: "Striking precision and boxing fundamentals", image: "https://images.unsplash.com/photo-1517438322307-e67111335449?auto=format&fit=crop&w=900&q=85", intro: "Learn the basics of stance, balance, and straight punches before adding speed or power. A coach can help you practice safely and refine technique.", sections: [{ heading: "Find a stable stance", text: "Stand balanced with knees soft and feet comfortably apart. Keep your hands up, shoulders relaxed, and chin protected. The exact stance can vary with your lead side and coaching style." }, { heading: "Practice clean punches", text: "Work on the jab and cross at low intensity. Turn through the hips and feet without locking the elbows, then return your hands to guard. Shadowboxing is a useful way to rehearse movement without impact." }, { heading: "Use equipment responsibly", text: "Wrap hands correctly and wear gloves when hitting a bag. Start with short rounds and focus on accuracy. Avoid sparring without qualified supervision and appropriate protective gear." }], takeaway: "Balance and control come before power; train with qualified supervision for contact work." },
];

const memberReviews = [
  { quote: "Training at FitGenAI has been an absolute game-changer for me. The personalized coaching and elite facilities helped me break through my plateaus and build lean muscle faster than ever. An unmatched fitness experience!", name: "Marcus H. Sterling", program: "Elite Bodybuilding" },
  { quote: "Joining FitGenAI completely changed my approach to fitness. The high-intensity circuits pushed my limits every session, and the atmosphere kept me motivated to show up daily. Highly recommended for real results!", name: "Robert K. Vance", program: "Power HIIT Circuit" },
];

const membershipPlans = [
  { name: "STARTER PASS", price: "1,500", icon: "✦", description: "Essential gym access to build your daily fitness routine with confidence.", features: ["Gym floor access", "Group classes included", "Fitness assessment", "Locker and shower access"] },
  { name: "ELITE ACCESS", price: "3,000", icon: "↗", description: "Extra coaching and class access to keep your progress moving.", features: ["Everything in Starter Pass", "Two personal coaching sessions", "Priority class booking", "Monthly progress check-in"] },
  { name: "VIP ULTRA", price: "5,000", icon: "♛", description: "A complete premium training experience with personal support.", features: ["Everything in Elite Access", "Unlimited personal training", "Customized nutrition guidance", "Recovery and guest perks"] },
];

function TeamPage({ onHome, onGetInTouch }) {
  return (
    <main className="fitgen-home fitgen-team-page">
      <div className="fitgen-utility"><div className="fitgen-utility__item">FITGENAI <span>TRAINING CLUB</span></div><a className="fitgen-utility__highlight" href="#team">YOUR GYM. YOUR NEXT LEVEL.</a><div className="fitgen-utility__hours">PERSONAL TRAINING · GROUP CLASSES · OPEN GYM</div><div className="fitgen-utility__social">INS. &nbsp; FB. &nbsp; X.</div></div>
      <header className="fitgen-header"><a className="site-brand" href="#home" onClick={(event) => { event.preventDefault(); onHome(); }} aria-label="FitGenAI home"><span className="site-brand__mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 7v10M18 7v10M3.5 9.5v5M20.5 9.5v5M6 12h12" /></svg></span><span>fitgenai.</span></a><nav className="fitgen-nav"><a href="#home" onClick={(event) => { event.preventDefault(); onHome(); }}>Home</a><a href="#team">Our team</a></nav><button className="fitgen-touch" type="button" onClick={onGetInTouch}>SIGN IN <Arrow diagonal /></button></header>
      <section className="fitgen-team-hero" id="team"><img src={teamGymBanner} alt="FitGenAI gym training floor" /><div className="fitgen-team-hero__shade" /><span className="fitgen-team-hero__cross" aria-hidden="true">×</span><div className="fitgen-team-hero__content"><p>FITGENAI COACHING</p><h1>OUR TEAM</h1></div><div className="fitgen-team-hero__crumb">HOME <b>/</b> <span>OUR TEAM</span></div></section>
      <section className="fitgen-team-list"><p className="fitgen-kicker">// COACHES WHO DRIVE RESULTS //</p><h2>OUR EXPERT COACHES<br />DEDICATED TO YOUR SUCCESS</h2><div className="fitgen-team-grid">{trainers.map((trainer) => <article className="fitgen-team-card" key={trainer.name}><div className="fitgen-team-card__photo"><img src={trainer.image} alt={`${trainer.name}, ${trainer.role.toLowerCase()}`} loading="lazy" /></div><div className="fitgen-team-card__body"><div><h3>{trainer.name}</h3><p>{trainer.role}</p></div><span aria-hidden="true"><Arrow diagonal /></span></div></article>)}</div></section>
      <footer className="fitgen-footer"><a className="site-brand" href="#home" onClick={(event) => { event.preventDefault(); onHome(); }}>fitgenai.</a><span>TRAIN WITH PURPOSE. GROW WITH FITGENAI.</span><button type="button" onClick={onGetInTouch}>MEMBER SIGN IN <Arrow diagonal /></button></footer>
    </main>
  );
}

export default function Landing({ onGetInTouch }) {
  const [pagesOpen, setPagesOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [classPage, setClassPage] = useState(0);
  const [activeTrainer, setActiveTrainer] = useState(4);
  const [showTrainerPage, setShowTrainerPage] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const closePages = () => setPagesOpen(false);

  useEffect(() => {
    if (!selectedArticle) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setSelectedArticle(null); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [selectedArticle]);

  useEffect(() => { document.title = "FitGenAI | Train with purpose"; }, []);

  if (showTrainerPage) return <TeamPage onHome={() => setShowTrainerPage(false)} onGetInTouch={onGetInTouch} />;

  return (
    <main className="fitgen-home" id="home">
      <div className="fitgen-utility">
        <div className="fitgen-utility__item">FITGENAI <span>TRAINING CLUB</span></div>
        <a className="fitgen-utility__highlight" href="#classes">YOUR GYM. YOUR NEXT LEVEL.</a>
        <div className="fitgen-utility__hours">PERSONAL TRAINING · GROUP CLASSES · OPEN GYM</div>
        <div className="fitgen-utility__social" aria-label="Follow FitGenAI">INS. &nbsp; FB. &nbsp; X.</div>
      </div>

      <header className="fitgen-header">
        <Brand />
        <button className="fitgen-menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={navOpen} onClick={() => setNavOpen(!navOpen)}>
          <span /><span />
        </button>
        <nav className={`fitgen-nav${navOpen ? " is-open" : ""}`} aria-label="Main navigation">
          <a className="is-current" href="#home" onClick={closePages}>Home</a>
          <div className={`fitgen-pages${pagesOpen ? " is-open" : ""}`} onMouseEnter={() => setPagesOpen(true)} onMouseLeave={() => setPagesOpen(false)}>
            <button type="button" aria-expanded={pagesOpen} onClick={() => setPagesOpen(!pagesOpen)}>Pages <span>⌄</span></button>
            <div className="fitgen-pages__menu">
              <a href="#about" onClick={closePages}>About FitGenAI</a>
              <a href="#classes" onClick={closePages}>Training programs</a>
              <a href="#journal" onClick={closePages}>Fitness journal</a>
            </div>
          </div>
          <a href="#classes" onClick={closePages}>Classes</a>
          <a href="#about" onClick={closePages}>Portfolio</a>
          <a href="#journal" onClick={closePages}>Blog</a>
          <a href="#contact" onClick={closePages}>Contact</a>
        </nav>
        <button className="fitgen-touch" type="button" onClick={onGetInTouch}>SIGN IN <Arrow diagonal /></button>
      </header>

      <section className="fitgen-hero" aria-labelledby="fitgen-title">
        <div className="fitgen-hero__pattern" aria-hidden="true"><i>×</i><i>×</i><i>×</i><i>×</i></div>
        <div className="fitgen-hero__inner">
          <div className="fitgen-hero__main">
            <p className="fitgen-kicker"><span /> YOUR NEIGHBORHOOD. YOUR STRONGEST SELF.</p>
            <h1 id="fitgen-title">RESULTS-DRIVEN<br />TRAINING PROGRAMS</h1>
            <div className="fitgen-promises">
              <span><b>✓</b> First week free, no excuses</span>
              <span><b>✓</b> Cancel anytime, no contracts</span>
              <span><b>✓</b> All classes included</span>
            </div>
            <div className="fitgen-actions">
              <button className="fitgen-button fitgen-button--dark" type="button" onClick={onGetInTouch}>CLAIM YOUR FREE PASS <Arrow /></button>
              <a className="fitgen-button fitgen-button--lime" href="#classes">EXPLORE THE WORKOUT <Arrow /></a>
            </div>
          </div>

          <aside className="fitgen-proof" aria-label="FitGenAI community">
            <div className="fitgen-proof__count"><strong>12,500<sup>+</sup></strong><span>FITNESS MEMBERS</span></div>
            <div className="fitgen-proof__rule" />
            <p><strong>FitGenAI</strong> — a space built for serious training, real transformation, and a community that pushes each other to rise higher every day.</p>
            <a href="#about" className="fitgen-proof__link">MEET YOUR NEW GYM <Arrow /></a>
          </aside>
        </div>
        <span className="fitgen-hero__x fitgen-hero__x--one" aria-hidden="true">×</span>
        <span className="fitgen-hero__x fitgen-hero__x--two" aria-hidden="true">×</span>
      </section>

      <section className="fitgen-feature-image" aria-label="FitGenAI training in action">
        <img src={battleRopesImage} alt="Athlete training with battle ropes at the gym" loading="lazy" />
        <span>TRAIN WITH INTENTION</span><span>FITGENAI TRAINING CLUB</span>
      </section>
      <div className="fitgen-ticker" aria-label="FitGenAI values">
        <div className="fitgen-ticker__track" aria-hidden="true">
          {[0,1].map((copy) => <span className="fitgen-ticker__set" key={copy}><b>SHAPE YOUR FUTURE NOW</b><i>×</i><b>CRUSH YOUR GOALS</b><i>×</i><b>UNLEASH YOUR POTENTIAL</b><i>×</i><b>JOIN THE FITGENAI COMMUNITY</b><i>×</i></span>)}
        </div>
      </div>
      <section className="fitgen-about" id="about" aria-labelledby="fitgen-about-title">
        <p className="fitgen-about__label">ABOUT FITGENAI</p>
        <h2 id="fitgen-about-title">FITGENAI IS BUILT FOR THOSE WHO TRAIN WITH PURPOSE. WE’RE A TEAM, A MINDSET, AND A SPACE WHERE PROGRESS IS THE STANDARD.</h2>
        <div className="fitgen-about__photo fitgen-about__photo--main"><img src="https://images.unsplash.com/photo-1675026918756-3413844ea9e5?auto=format&fit=crop&w=1200&q=90" alt="Athlete performing a barbell squat in the gym" loading="lazy" /></div>
        <div className="fitgen-about__photo fitgen-about__photo--secondary"><img src="https://images.unsplash.com/photo-1704223523518-e3ce27879f99?auto=format&fit=crop&w=1100&q=90" alt="Athlete training with dumbbells" loading="lazy" /></div>
        <div className="fitgen-about__copy">
          <p>At FitGenAI, we strip away the fluff to focus on what truly matters: your progress. Our gym brings expert coaching together with a community built to help you keep showing up.</p>
          <ul><li>Dedicated spaces for strength and cardio</li><li>A welcoming, community-driven environment</li><li>Training for a wide range of fitness levels</li></ul>
          <a className="fitgen-about__button" href="#classes">READ MORE ABOUT US <Arrow diagonal /></a>
        </div>
        <span className="fitgen-about__cross" aria-hidden="true">×</span>
      </section>

      <section className="fitgen-below" id="classes">
        <div className="fitgen-below__heading"><p className="fitgen-kicker">// CLASSES //</p><h2>CHOOSE YOUR CHALLENGE</h2><p>From sweat-dripping cardio to raw strength and technique — pick your grind and go all in.</p></div>
        <div className="fitgen-class-carousel" aria-live="polite">
          <div className="fitgen-class-track" style={{ transform: `translateX(-${classPage * 50}%)` }}>
            {classPrograms.map((page, pageIndex) => (
              <div className="fitgen-class-page" key={pageIndex} aria-label={`Class page ${pageIndex + 1}`}>
                {page.map((program) => (
                  <article className="fitgen-class-card" key={program.title}>
                    <div className="fitgen-class-card__image"><img src={program.image} alt={`${program.title} training session`} loading="lazy" /><span>{program.tag}</span></div>
                    <div className="fitgen-class-card__body"><button className="fitgen-class-card__read" type="button" onClick={onGetInTouch}>READ MORE <Arrow diagonal /></button><h3>{program.title}</h3><p>{program.text}</p></div>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="fitgen-class-controls" aria-label="Choose a class page">
          <button type="button" aria-label="Previous classes" onClick={() => setClassPage((page) => page === 0 ? 1 : 0)}><span aria-hidden="true">←</span></button>
          <button type="button" aria-label="Next classes" onClick={() => setClassPage((page) => page === 0 ? 1 : 0)}><span aria-hidden="true">→</span></button>
        </div>
      </section>
      <section className="fitgen-difference" aria-labelledby="fitgen-difference-title">
        <div className="fitgen-difference__copy"><p className="fitgen-kicker">// WHY TRAIN WITH FITGENAI? //</p><h2 id="fitgen-difference-title">THE DIFFERENCE THAT DRIVES YOUR REAL RESULTS</h2><p className="fitgen-difference__intro">More than just a gym. A proven path to your peak performance.</p><div className="fitgen-difference__stats"><div><strong>98%</strong><span>MEMBER SATISFACTION</span></div><div><strong>25<sup>+</sup></strong><span>EXPERT COACHES</span></div></div></div>
        <div className="fitgen-difference__photo"><img src="https://images.unsplash.com/photo-1549361360-04d48152048e?auto=format&fit=crop&w=1200&q=90" alt="Athlete training on a curved treadmill" loading="lazy" /></div>
      </section>
      <section className="fitgen-benefits" id="journal" aria-label="FitGenAI membership benefits">
        <aside className="fitgen-benefits__price"><span>STARTING AT JUST</span><div><strong>₹1,500</strong><small>/MONTH</small></div><button type="button" onClick={onGetInTouch}>CLAIM YOUR PASS <Arrow /></button></aside>
        <div className="fitgen-benefits__grid">{benefits.map((benefit) => <article className="fitgen-benefit" key={benefit.title}><span className="fitgen-benefit__icon"><BenefitIcon type={benefit.icon} /></span><h3>{benefit.title}</h3><p>{benefit.text}</p></article>)}</div>
      </section>
      <section className="fitgen-trainers" aria-labelledby="fitgen-trainers-title">
        <div className="fitgen-trainers__heading"><p className="fitgen-kicker">// MEET OUR TRAINERS //</p><h2 id="fitgen-trainers-title">GUIDED BY THE BEST TRAINERS</h2><p>Experienced coaches bring knowledge and personal guidance to every training goal.</p></div>
        <div className="fitgen-trainers__list-wrap">
          <div className="fitgen-trainers__list">{trainers.map((trainer, index) => <button className={`fitgen-trainer-row${activeTrainer === index ? " is-active" : ""}`} type="button" key={trainer.name} onMouseEnter={() => setActiveTrainer(index)} onFocus={() => setActiveTrainer(index)} onClick={() => setActiveTrainer(index)}><span className="fitgen-trainer-row__name">{trainer.name}</span><span className="fitgen-trainer-row__role">/ &nbsp;{trainer.role}&nbsp; /</span><span className="fitgen-trainer-row__social" aria-hidden="true"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></svg></i><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 11.18 18a19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.91-8.68A2 2 0 0 1 3.25 1h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.69 2.8a2 2 0 0 1-.45 2.11L7.22 8.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.33 1.84.56 2.8.69A2 2 0 0 1 22 16.92z" /></svg></i></span><span className="fitgen-trainer-row__arrow"><Arrow diagonal /></span></button>)}</div>
          <div className="fitgen-trainers__preview" style={{ top: `${activeTrainer * 91 + 41}px` }} aria-hidden="true"><img src={trainers[activeTrainer].image} alt="" /></div>
        </div>
        <button className={`fitgen-trainers__all${activeTrainer === trainers.length - 1 ? " has-lower-preview" : ""}`} type="button" onClick={() => { setShowTrainerPage(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>VIEW ALL TRAINERS <Arrow diagonal /></button>
        <div className="fitgen-articles" aria-label="Fitness articles moving from right to left">
          <div className="fitgen-articles__track">
            {[0, 1].map((copy) => <div className="fitgen-articles__group" key={copy} aria-hidden={copy === 1}>
              {fitnessArticles.map((article) => <article className="fitgen-article-card" key={`${copy}-${article.title}`}>
                <div className="fitgen-article-card__photo"><img src={article.image} alt="" loading="lazy" /><span>{article.category}</span><button type="button" onClick={() => setSelectedArticle(article)}>READ THE ARTICLE <Arrow /></button></div>
                <h3>{article.title}</h3>
              </article>)}
            </div>)}
          </div>
        </div>
      </section>
      {selectedArticle && <div className="fitgen-article-dialog" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedArticle(null); }}>
        <article className="fitgen-article-dialog__panel" role="dialog" aria-modal="true" aria-labelledby="fitgen-article-title">
          <button className="fitgen-article-dialog__close" type="button" aria-label="Close article" onClick={() => setSelectedArticle(null)}>×</button>
          <p className="fitgen-kicker">// {selectedArticle.category} //</p>
          <h2 id="fitgen-article-title">{selectedArticle.title}</h2>
          <p className="fitgen-article-dialog__intro">{selectedArticle.intro}</p>
          <div className="fitgen-article-dialog__sections">{selectedArticle.sections.map((section) => <section key={section.heading}><h3>{section.heading}</h3><p>{section.text}</p></section>)}</div>
          <p className="fitgen-article-dialog__takeaway"><strong>FITGENAI TAKEAWAY</strong>{selectedArticle.takeaway}</p>
          <button className="fitgen-article-dialog__back" type="button" onClick={() => setSelectedArticle(null)}>BACK TO ARTICLES <Arrow /></button>
        </article>
      </div>}
      <section className="fitgen-review" aria-label="FitGenAI member reviews" aria-live="polite">
        <span className="fitgen-review__cross fitgen-review__cross--left" aria-hidden="true">×</span>
        <span className="fitgen-review__cross fitgen-review__cross--right" aria-hidden="true">×</span>
        <div className="fitgen-review__mark" aria-hidden="true"><i /><i /></div>
        <button className="fitgen-review__arrow fitgen-review__arrow--left" type="button" aria-label="Previous review" onClick={() => setReviewIndex((index) => (index - 1 + memberReviews.length) % memberReviews.length)}><span aria-hidden="true">←</span></button>
        <blockquote className="fitgen-review__content" key={reviewIndex}>
          <p>“{memberReviews[reviewIndex].quote}”</p>
          <footer><strong>{memberReviews[reviewIndex].name}</strong><span>{memberReviews[reviewIndex].program}</span></footer>
        </blockquote>
        <button className="fitgen-review__arrow fitgen-review__arrow--right" type="button" aria-label="Next review" onClick={() => setReviewIndex((index) => (index + 1) % memberReviews.length)}><span aria-hidden="true">→</span></button>
      </section>
      <section className="fitgen-memberships" id="membership" aria-labelledby="fitgen-memberships-title">
        <div className="fitgen-memberships__heading"><p className="fitgen-kicker">// MEMBERSHIP PLANS //</p><h2 id="fitgen-memberships-title">THE BEST VALUE FOR YOUR BODY</h2><p>Choose a flexible monthly plan that fits your routine. Clear pricing, no hidden commitment fees.</p></div>
        <div className="fitgen-memberships__grid">{membershipPlans.map((plan, index) => <article className={`fitgen-plan${index === 1 ? " is-featured" : ""}`} key={plan.name}>
          <span className="fitgen-plan__tag">{plan.name}</span>
          <div className="fitgen-plan__top"><span className="fitgen-plan__icon" aria-hidden="true">{plan.icon}</span><p><strong>₹{plan.price}</strong><span>/ MONTH</span></p></div>
          <p className="fitgen-plan__description">{plan.description}</p>
          <ul>{plan.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          <button type="button" onClick={onGetInTouch}>GET {plan.name} <Arrow diagonal /></button>
        </article>)}</div>
      </section>
      <section className="fitgen-trial" id="trial" aria-labelledby="fitgen-trial-title">
        <div className="fitgen-trial__visual"><img src={freeTrialGroup} alt="Two gym members training together" /><span>FIRST TIME AT GYM</span><h2 id="fitgen-trial-title">CLAIM A FREE TRIAL AND FITNESS ASSESSMENT!</h2></div>
        <form className="fitgen-trial__form" onSubmit={(event) => { event.preventDefault(); onGetInTouch(); }}>
          <p className="fitgen-kicker">// START YOUR TRANSFORMATION //</p>
          <div className="fitgen-trial__fields"><input type="text" name="name" placeholder="Enter your name*" aria-label="Your name" required /><input type="email" name="email" placeholder="Enter your email*" aria-label="Your email" required /><input type="number" name="weight" placeholder="Weight (kg)" aria-label="Weight in kilograms" min="1" /><input type="number" name="height" placeholder="Height (cm)" aria-label="Height in centimeters" min="1" /><input type="number" name="age" placeholder="Age" aria-label="Age" min="13" max="100" /><select name="gender" aria-label="Gender" defaultValue=""><option value="" disabled>Gender</option><option>Woman</option><option>Man</option><option>Prefer not to say</option></select><select name="experience" aria-label="Training experience" defaultValue=""><option value="" disabled>Your Experience Level</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
          <button className="fitgen-trial__submit" type="submit">CLAIM YOUR FREE PASS <Arrow diagonal /></button>
        </form>
      </section>
      <footer className="fitgen-footer" id="contact">
        <div className="fitgen-footer__brand"><Brand /><span>TRAIN WITH PURPOSE.<br />GROW WITH FITGENAI.</span></div>
        <div className="fitgen-footer__column"><h3>// SUPPORT CENTER //</h3><p><strong>Phone:</strong> +91 90000 00000</p><p><strong>Email:</strong> hello@fitgenai.in</p></div>
        <div className="fitgen-footer__column"><h3>// OPENING HOURS //</h3><p><strong>Mon - Fri:</strong> 06:00 AM - 10:00 PM</p><p><strong>Weekends:</strong> 08:00 AM - 08:00 PM</p></div>
        <div className="fitgen-footer__column"><h3>// ADDRESS //</h3><p><strong>Gym location:</strong> Bengaluru, Karnataka, India</p><button type="button" onClick={onGetInTouch}>MEMBER SIGN IN <Arrow diagonal /></button></div>
        <div className="fitgen-footer__bottom"><span>INS. &nbsp; FB. &nbsp; X.</span><span>© 2026 FitGenAI. All rights reserved.</span><span>Terms of use &nbsp; · &nbsp; Privacy policy</span></div>
      </footer>
    </main>
  );
}
