// Match source domains (including subdomains) and explicit utm_source values.
const sources = [
  'bing', 'bing.com', 'chatgpt', 'chatgpt.com', 'openai.com', 'gemini', 'gemini.google.com',
  'bard.google.com', 'perplexity', 'perplexity.ai', 'claude.ai', 'copilot.microsoft.com',
  'aitoolindex.io', 'smartbiztools.io', 'curatahub.com', 'nosignuptools.com', 'findaitools.app',
  'duososo.com', 'authoraz.com', 'aifreelist.com', 'futuretools.io', 'toolocate.com', 'qwenai.site',
  'ku.edu', 'ttu.edu', 'udel.edu', 'duke.edu', 'upenn.edu',
  'github', 'github.com', 'colab.research.google.com', 'extpose.com', 'find-extensions.com',
  'datascienceweekly.org', 'datascienceweekly.substack.com', 'data-is-plural.com',
  'flowingdata.com', 'techradar.com', 'content-technologist.com',
  'journaliststoolbox.ai', 'toolsmithweekly.com', 'therundown.ai',
  'aicrossing.org', 'class6x.com', 'genaiedu.org', 'curatux.com', 'marketermilk.com',
  'makeuseof.com', 'elegantthemes.com', 'geeky-gadgets.com', 'practicalecommerce.com',
  'printify.com', 'prdaily.com', 'selfpublishing.com', 'fewertools.com',
];

export const referralSources = new RegExp(
  `^([a-z0-9-]+\\.)*(` + sources.map(s => s.replaceAll('.', '\\.')).join('|') + ')$', 'i',
);
