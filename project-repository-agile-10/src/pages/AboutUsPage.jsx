import Navbar from "../components/Navbar";

function AboutUsPage() {
  const teamMembers = [
    {
      name: "Brianna Flores",
      image: "/team/brianna.jpg",
      about:
        "Hi guys! I'm Brianna, a senior Computer Science student at the University of Texas at El Paso and I will be graduating this semester. Throughout my courses I discovered a strong passion for cybersecurity, which is the career path I plan to pursue. I especially enjoy working on projects that combine software development with security concepts because they allow me to apply what I am learning in a real-world way. I currently work on campus as a Security Operations Intern with the Information Security Office, where my main specialty is working with Splunk to support security monitoring and analysis. Outside of school and work, I enjoy playing sand volleyball with my friends, reading, and spending time with my family.",
    },
    {
      name: "Rui Camou",
      image: "/team/rui.jpg",
      about:
        "Hi, guys I'm Rui a Third Year Computer Science student at the University of Texas at El Paso with a strong interest in artificial intelligence and machine learning, driven by a desire to build technology that creates real-world impact. Through my research with the Computing Alliance of Hispanic-Serving Institutions (CAHSI), I have developed deep learning models for real-time traffic sign classification, gaining experience in data preprocessing, model training, and evaluation. In addition to research, I am actively involved in mentoring as part of the Google Developer Student Club and as an Intro Lead for a Coding Interview Club, where I help students strengthen their problem-solving skills and prepare for technical interviews. I have also built full-stack applications, including an e-commerce platform using React, Tailwind CSS, and Firebase, and I enjoy combining software engineering with intelligent features such as personalized recommendations. I am currently seeking opportunities in AI/ML and software engineering, with long-term goals of contributing to impactful technologies and pursuing graduate studies in computer science.",
    },
    {
      name: "Andrea Davila",
      image: "/team/andrea.JPG",
      about:
        "Hi! I’m Andrea Davila, a Computer Science Junior with a Minor in Mathematics with a strong interest in cybersecurity and software development. I enjoy solving problems through code and continuously expanding my technical skills. Currently, I work in the IT department at my university, where I manage MySQL databases and collaborate with a small team improve data accuracy.",
    },
    {
      name: "Michael Schwarz",
      image: "/team/michael.jpg",
      about:
        "My name is Michael Schwarz, I am a senior in computer science at the University of Texas at El Paso. My hobbies are going to the gym, playing guitar, and playing video games. I have lived in El Paso my whole life but I hope to move to somewhere else in the future (something like California). I like all types of music but Daft Punk is my favorite artist and EDM is my favorite genre. Currently, I do research for the University related to ontologies, and I hope to be able to do more research when I graduate.",
    },
    {
      name: "Kevin Llamas",
      image: "/team/kevin.png",
      about:
        "I’m a Computer Science student focused on software engineering, with an interest in building efficient, reliable, and well-structured software. I enjoy problem-solving, writing clean and maintainable code, and learning how to design systems that scale and work well in real-world scenarios. I value clear communication, collaboration, and continuous improvement as I grow as a developer. I’m currently seeking software engineering internship opportunities where I can apply my skills, gain hands-on experience, and learn from experienced engineers.",
    },
  ];

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-blue-50 px-6 py-10">
        <section className="mx-auto max-w-[1200px]">
          {/* Team Header */}
          <div className="mb-12 rounded-[32px] border border-white bg-white/90 p-8 text-center shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
            <div className="mx-auto mb-6 h-[320px] w-full max-w-[850px] overflow-hidden rounded-[28px] bg-gray-100 shadow-md">
              <img
                src="/team/team.jpg"
                alt="Los Mineros Team"
                className="h-full w-full object-cover"
              />
            </div>

            <p className="mb-2 text-sm font-bold uppercase tracking-[0.25em] text-[#7CC8F8]">
              Meet the team behind
            </p>

            <h1 className="m-0 text-4xl font-black text-gray-900 md:text-5xl">
              ShopNGo
            </h1>

            <p className="mx-auto mt-4 max-w-3xl text-base leading-7 text-gray-600">
              Our goal was to build an
              e-commerce website that is easy to use, organized, and helpful for
              buyers, sellers, and admins.
            </p>
          </div>

          {/* Team Members */}
          <div className="space-y-8">
            {teamMembers.map((member, index) => (
              <div
                key={index}
                className="grid gap-6 rounded-[28px] border border-white bg-white p-6 shadow-[0_14px_35px_rgba(15,23,42,0.07)] md:grid-cols-[220px_1fr] md:items-center"
              >
                <div className="h-[220px] w-full overflow-hidden rounded-[24px] bg-gradient-to-br from-pink-100 to-blue-100 md:w-[220px]">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="text-left">
                  <h2 className="mb-3 text-2xl font-black text-gray-900">
                    {member.name}
                  </h2>

                  <p className="text-base leading-7 text-gray-600">
                    {member.about}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export default AboutUsPage;