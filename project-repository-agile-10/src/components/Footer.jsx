import {
    FaFacebookF,
    FaInstagram,
    FaYoutube,
    FaPinterestP,
    FaSpotify,
    FaTiktok,
  } from "react-icons/fa";
  import { FaXTwitter, FaThreads } from "react-icons/fa6";
  
  function Footer() {
    return (
      <footer className="mt-16 border-t border-[#E7ECF3] bg-white">
        <div className="mx-auto max-w-[1400px] px-6 py-14">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="mb-5 text-lg font-extrabold uppercase text-[#24324A]">
                About
              </h3>
              <ul className="space-y-4 text-[#6F829A]">
                <li><a href="#" className="hover:text-[#24324A]">ShopNGo Community</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Student Discount</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Careers</a></li>
              </ul>
            </div>
  
            <div>
              <h3 className="mb-5 text-lg font-extrabold uppercase text-[#24324A]">
                Support
              </h3>
              <ul className="space-y-4 text-[#6F829A]">
                <li><a href="#" className="hover:text-[#24324A]">FAQ</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Contact Us</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Returns</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Shipping</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Women&apos;s Size Guide</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Men&apos;s Size Guide</a></li>
              </ul>
            </div>
  
            <div>
              <h3 className="mb-5 text-lg font-extrabold uppercase text-[#24324A]">
                Policies
              </h3>
              <ul className="space-y-4 text-[#6F829A]">
                <li><a href="#" className="hover:text-[#24324A]">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[#24324A]">Terms &amp; Conditions</a></li>
              </ul>
            </div>
  
            <div>
              <h3 className="mb-5 text-lg font-extrabold uppercase text-[#24324A]">
                ShopNGo App
              </h3>
              <p className="mb-5 max-w-[320px] text-[#6F829A]">
                Explore your best shopping experience with deals, wishlists,
                and fast checkout anywhere, anytime.
              </p>
  
              <div className="flex items-center gap-4">
                <div className="flex h-[120px] w-[120px] items-center justify-center rounded-xl border border-[#E7ECF3] bg-[#F8FBFF] text-sm font-semibold text-[#6F829A]">
                  QR Code
                </div>
  
                <div className="flex flex-col gap-3">
                  <button className="rounded-xl bg-black px-5 py-3 text-sm font-bold text-white">
                    Download on the App Store
                  </button>
                  <button className="rounded-xl bg-black px-5 py-3 text-sm font-bold text-white">
                    Get it on Google Play
                  </button>
                </div>
              </div>
            </div>
          </div>
  
          <div className="mt-12 flex flex-col gap-8 border-t border-[#E7ECF3] pt-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[#24324A]">
              <span className="rounded-md border border-[#E7ECF3] px-3 py-2">Visa</span>
              <span className="rounded-md border border-[#E7ECF3] px-3 py-2">Mastercard</span>
              <span className="rounded-md border border-[#E7ECF3] px-3 py-2">Apple Pay</span>
              <span className="rounded-md border border-[#E7ECF3] px-3 py-2">Paypal</span>
              <span className="rounded-md border border-[#E7ECF3] px-3 py-2">AmEx</span>
            </div>
  
            <div className="flex flex-wrap items-center gap-5 text-2xl text-[#24324A]">
              <a href="#" className="hover:text-[#E16A8C]"><FaFacebookF /></a>
              <a href="#" className="hover:text-[#E16A8C]"><FaXTwitter /></a>
              <a href="#" className="hover:text-[#E16A8C]"><FaInstagram /></a>
              <a href="#" className="hover:text-[#E16A8C]"><FaThreads /></a>
              <a href="#" className="hover:text-[#E16A8C]"><FaPinterestP /></a>
              <a href="#" className="hover:text-[#E16A8C]"><FaYoutube /></a>
              <a href="#" className="hover:text-[#E16A8C]"><FaTiktok /></a>
              <a href="#" className="hover:text-[#E16A8C]"><FaSpotify /></a>
            </div>
          </div>
  
          <div className="mt-8 border-t border-[#E7ECF3] pt-6 text-sm text-[#6F829A]">
            This website uses cookies to ensure you get the best experience.
            <a href="#" className="ml-2 font-medium text-[#24324A] underline">
              Learn more
            </a>
          </div>
        </div>
      </footer>
    );
  }
  
  export default Footer;