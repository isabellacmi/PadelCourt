import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description = 'Sistema de Gestión de Canchas de Pádel - Reservas, canchas y eventos.',
  ogTitle,
  ogDescription,
}) => {
  useEffect(() => {
    document.title = `${title} | PadelCourt`;

    const setMeta = (name: string, content: string, property = false) => {
      const attr = property ? 'property' : 'name';
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta('description', description);
    setMeta('og:title', ogTitle || title, true);
    setMeta('og:description', ogDescription || description, true);
    setMeta('og:type', 'website', true);
  }, [title, description, ogTitle, ogDescription]);

  return null;
};

export default SEOHead;
