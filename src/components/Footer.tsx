function Footer() {
  return (
    <footer id="footer" className="bg-[#4B3028] px-12 pt-14 pb-6 text-white">

      <div className="grid grid-cols-3 gap-12">

        {/* Sayt haqqında */}
        <div>
          <h2 className="text-3xl font-bold">
            Book<span className="text-[#f1ddbf]">Store</span>
          </h2>

          <p className="mt-5 max-w-xs leading-7 text-gray-400">
            Kitabların sehrli dünyasına xoş gəlmisən!
            Sevdiyin kitabları bizimlə kəşf et, öyrən
            və inkişaf et.
          </p>
        </div>

        {/* Sürətli keçidlər */}
        <div>
          <h3 className="mb-5 text-xl font-bold">
            Sürətli keçidlər
          </h3>

          <ul className="space-y-3 text-gray-400">
            <li><a href="#home">Ana səhifə</a></li>
            <li><a href="#categories">Kateqoriyalar</a></li>
            <li><a href="#books">Kitablar</a></li>
            <li><a href="#footer">Əlaqə</a></li>
          </ul>
        </div>

        {/* Əlaqə */}
        <div>
          <h3 className="mb-5 text-xl font-bold">
            Əlaqə məlumatları
          </h3>

          <div className="space-y-4 text-gray-400">
            <p>📍 Azərbaycan</p>
            <p>📧 info@bookstore.az</p>
            <p>📞 +994 50 000 00 00</p>
          </div>
        </div>

      </div>

      <div className="mt-12 border-t border-gray-700 pt-6 text-center">
        <p className="text-sm text-gray-500">
          © 2026 BookStore. Bütün hüquqlar qorunur.
        </p>
      </div>

    </footer>
  );
}

export default Footer;