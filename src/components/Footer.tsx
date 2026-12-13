
function Footer() {
  return (
    <footer
      id="footer"
      className="bg-[#4B3028] px-5 pt-10 pb-6 text-white sm:px-8 sm:pt-14 lg:px-12"
    >
      <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-12">

        {/* Sayt haqqında */}
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Book<span className="text-[#f1ddbf]">Store</span>
          </h2>

          <p className="mt-4 max-w-xs text-sm leading-7 text-gray-400 sm:text-base">
            Kitabların sehrli dünyasına xoş gəlmisən!
            Sevdiyin kitabları bizimlə kəşf et, öyrən
            və inkişaf et.
          </p>
        </div>

        {/* Sürətli keçidlər */}
        <div>
          <h3 className="mb-4 text-lg font-bold sm:text-xl">
            Sürətli keçidlər
          </h3>

          <ul className="space-y-3 text-sm text-gray-400 sm:text-base">
            <li><a href="#home" className="transition hover:text-white">Ana səhifə</a></li>
            <li><a href="#categories" className="transition hover:text-white">Kateqoriyalar</a></li>
            <li><a href="#books" className="transition hover:text-white">Kitablar</a></li>
            <li><a href="#footer" className="transition hover:text-white">Əlaqə</a></li>
          </ul>
        </div>

        {/* Əlaqə */}
        <div>
          <h3 className="mb-4 text-lg font-bold sm:text-xl">
            Əlaqə məlumatları
          </h3>

          <div className="space-y-4  text-sm text-gray-400 sm:text-base">
            <p>
  📧{" "}
  <a
    href="https://mail.google.com/mail/?view=cm&fs=1&to=bookstorecontact13@gmail.com"
    target="_blank"
    rel="noopener noreferrer"
    className="transition hover:text-white"
  >
    bookstorecontact13@gmail.com
  </a>
</p>
            <p>📞 +994 55 367 99 91</p>
          </div>
        </div>

      </div>

      {/* Copyright */}
      <div className="mt-10 border-t border-gray-700 pt-6 text-center sm:mt-12">
        <p className="text-xs text-gray-500 sm:text-sm">
          © 2026 BookStore. Bütün hüquqlar qorunur.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
