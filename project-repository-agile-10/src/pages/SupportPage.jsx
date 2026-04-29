import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

function SupportPage() {
  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB] px-4 py-10">
        <div className="mx-auto mb-8 flex max-w-[900px] items-center justify-between gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
            Support
          </h1>

          <Link
            to="/user-account"
            className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
          >
            ← Back
          </Link>
        </div>

        <div className="mx-auto max-w-[900px] rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
          <h2 className="text-3xl font-extrabold text-[#24324A]">
            Need help or assistance?
          </h2>

          <p className="mt-3 text-lg text-[#6F829A]">
            Contact ShopNGo support using the email or phone number below.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <a
              href="mailto:ShopNGoHELP@shopngo.com"
              className="rounded-[24px] border border-[#E7ECF3] bg-[#F8FCFF] p-6 transition-all hover:bg-[#DFF4FF]"
            >
              <p className="text-sm font-bold uppercase tracking-[0.15em] text-[#8CA0B8]">
                Email Support
              </p>

              <p className="mt-3 break-all text-xl font-extrabold text-[#24324A]">
                ShopNGoHELP@shopngo.com
              </p>

              <p className="mt-3 text-sm text-[#6F829A]">
                Click to open your email app.
              </p>
            </a>

            <a
              href="tel:9157467646"
              className="rounded-[24px] border border-[#E7ECF3] bg-[#F8FCFF] p-6 transition-all hover:bg-[#DFF4FF]"
            >
              <p className="text-sm font-bold uppercase tracking-[0.15em] text-[#8CA0B8]">
                Phone Support
              </p>

              <p className="mt-3 text-xl font-extrabold text-[#24324A]">
                (915) SHOP-NGO
              </p>

              <p className="mt-1 text-lg font-bold text-[#6F829A]">
                (915) 746-7646
              </p>

              <p className="mt-3 text-sm text-[#6F829A]">
                Click to call from supported devices.
              </p>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

export default SupportPage;