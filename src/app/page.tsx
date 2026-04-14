import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl px-6 flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="text-xl font-bold text-gray-900">PageCraft</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors px-4 py-2 rounded-xl hover:bg-gray-50"
            >
              Connexion
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 transition-all hover:shadow-lg"
            >
              Inscription gratuite
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Background gradient blobs */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-indigo-50/80 to-violet-50/40 rounded-full blur-3xl" />
        </div>

        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-700 mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
            Nouveau — Éditeur drag & drop disponible
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-6 leading-[1.1]">
            Créez des pages{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              partageables
            </span>
            {' '}en quelques minutes
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Construisez des pages de destination professionnelles sans coder.
            Partagez un lien, suivez les clics, et développez votre audience.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-4 text-lg font-semibold text-white shadow-lg hover:from-indigo-700 hover:to-violet-700 transition-all hover:shadow-xl hover:scale-105 active:scale-100"
            >
              Commencer gratuitement →
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white px-8 py-4 text-lg font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all"
            >
              Voir comment ça marche
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-12 flex items-center justify-center gap-2 text-sm text-gray-400">
            <div className="flex -space-x-2">
              {['bg-indigo-400', 'bg-violet-400', 'bg-pink-400', 'bg-amber-400'].map((color, i) => (
                <div key={i} className={`h-7 w-7 rounded-full ${color} ring-2 ring-white flex items-center justify-center text-white text-xs font-bold`}>
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <span>Rejoint par +2,000 créateurs</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              Des outils puissants pour créer, partager et mesurer vos pages.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: '⚡',
                gradient: 'from-indigo-500 to-indigo-600',
                bgGradient: 'from-indigo-50 to-indigo-100/50',
                title: 'Éditeur drag & drop',
                description:
                  "Organisez vos sections et modules en les glissant-déposant. Aucune compétence technique requise. Créez des pages magnifiques en quelques clics.",
                badge: 'Intuitif',
              },
              {
                icon: '🔗',
                gradient: 'from-violet-500 to-violet-600',
                bgGradient: 'from-violet-50 to-violet-100/50',
                title: 'Partage instantané',
                description:
                  "Obtenez un lien unique et un QR code pour chaque page. Partagez en un clic sur tous vos réseaux. Vos pages sont optimisées mobile.",
                badge: 'Rapide',
              },
              {
                icon: '📊',
                gradient: 'from-pink-500 to-rose-600',
                bgGradient: 'from-pink-50 to-rose-100/50',
                title: 'Analytics en temps réel',
                description:
                  "Suivez les clics sur chaque bouton, module et lien. Comprenez ce qui fonctionne et optimisez vos pages pour de meilleurs résultats.",
                badge: 'Puissant',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group relative rounded-3xl border border-white bg-white p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.bgGradient} mb-6`}>
                  <span className="text-2xl">{feature.icon}</span>
                </div>
                <div className="mb-2 flex items-center gap-2">
                  <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
                  <span className={`rounded-full bg-gradient-to-r ${feature.gradient} px-2.5 py-0.5 text-xs font-medium text-white`}>
                    {feature.badge}
                  </span>
                </div>
                <p className="text-gray-500 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-lg text-gray-500">
              Trois étapes simples pour lancer votre page.
            </p>
          </div>

          <div className="relative grid md:grid-cols-3 gap-12">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-8 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-indigo-200 via-violet-200 to-pink-200" />

            {[
              {
                step: '01',
                title: 'Créez',
                description:
                  'Inscrivez-vous gratuitement et créez votre première page en moins de 2 minutes.',
                color: 'bg-indigo-600',
              },
              {
                step: '02',
                title: 'Personnalisez',
                description:
                  "Ajoutez votre logo, des boutons d'action, des images et configurez les couleurs à votre image.",
                color: 'bg-violet-600',
              },
              {
                step: '03',
                title: 'Partagez',
                description:
                  'Publiez votre page et partagez le lien ou le QR code partout où vous le souhaitez.',
                color: 'bg-pink-600',
              },
            ].map((step) => (
              <div key={step.step} className="flex flex-col items-center text-center">
                <div className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl ${step.color} text-white font-bold text-lg shadow-lg mb-6`}>
                  {step.step}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-500 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-20 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-px shadow-2xl">
            <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-12 text-center">
              <h3 className="text-3xl font-bold text-white mb-4">
                Prêt à créer votre page ?
              </h3>
              <p className="text-indigo-200 mb-8 text-lg">
                Gratuit pour commencer. Aucune carte bancaire requise.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-semibold text-indigo-700 shadow-lg hover:bg-indigo-50 transition-all hover:scale-105"
              >
                Commencer gratuitement →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-12 px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">P</span>
            </div>
            <span className="font-semibold text-gray-900">PageCraft</span>
          </div>
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} PageCraft. Tous droits réservés.
          </p>
          <div className="flex gap-6 text-sm text-gray-400">
            <Link href="#" className="hover:text-gray-600 transition-colors">Confidentialité</Link>
            <Link href="#" className="hover:text-gray-600 transition-colors">CGU</Link>
            <Link href="#" className="hover:text-gray-600 transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
