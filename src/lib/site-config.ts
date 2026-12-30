export interface AuthorLink {
  id: "github" | "linkedin" | "repository" | "portfolio" | "email";
  label: string;
  href: string;
  external: boolean;
}

export interface SiteConfig {
  appName: string;
  tagline: string;
  author: {
    name: string;
    role: string;
    bio: string;
    githubUrl: string;
    linkedinUrl: string;
    repositoryUrl: string;
    portfolioUrl?: string;
    email?: string;
  };
}

/**
 * Metadados públicos exibidos na landing page para recrutadores.
 * Edite os placeholders abaixo com seus dados reais.
 */
export const siteConfig: SiteConfig = {
  appName: "MonitorFinanceiro",
  tagline:
    "Controle financeiro pessoal com fluxo de caixa, previsão de quitação de dívidas, evolução patrimonial e calendário mensal.",
  author: {
    name: "Luiz Gustavo",
    role: "Desenvolvedor Full Stack",
    bio: "Projeto desenvolvido com foco em arquitetura limpa, segurança por Row Level Security (RLS), cálculos monetários precisos em centavos e experiência responsiva mobile-first (PWA).",
    githubUrl: "https://github.com/CostelaGit",
    linkedinUrl: "https://www.linkedin.com/in/luiz-gustavo-p/",
    repositoryUrl: "https://github.com/CostelaGit/MonitorFinanceiro",
    portfolioUrl: "",
    email: "",
  },
};

/**
 * Returns only non-empty author/repository links so empty optional placeholders
 * are omitted cleanly from the UI.
 */
export function getAuthorLinks(
  author: SiteConfig["author"] = siteConfig.author
): AuthorLink[] {
  const candidates: Array<{
    id: AuthorLink["id"];
    label: string;
    raw?: string;
    external: boolean;
    prefix?: string;
  }> = [
    {
      id: "repository",
      label: "Repositório",
      raw: author.repositoryUrl,
      external: true,
    },
    {
      id: "github",
      label: "GitHub",
      raw: author.githubUrl,
      external: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      raw: author.linkedinUrl,
      external: true,
    },
    {
      id: "portfolio",
      label: "Portfólio",
      raw: author.portfolioUrl,
      external: true,
    },
    {
      id: "email",
      label: "E-mail",
      raw: author.email,
      external: false,
      prefix: "mailto:",
    },
  ];

  const links: AuthorLink[] = [];
  for (const item of candidates) {
    const trimmed = item.raw?.trim();
    if (!trimmed) continue;
    const href =
      item.prefix && !trimmed.startsWith(item.prefix)
        ? `${item.prefix}${trimmed}`
        : trimmed;
    links.push({
      id: item.id,
      label: item.label,
      href,
      external: item.external,
    });
  }
  return links;
}
