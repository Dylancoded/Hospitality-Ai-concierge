const RECAPTCHA_SITE_KEY = "6LfHlaotAAAAABEsE6QIlkoQei64wEDgdUHD-ms6";

type RecaptchaEnterprise = {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
};

declare global {
  interface Window {
    grecaptcha?: {
      enterprise?: RecaptchaEnterprise;
    };
  }
}

export async function executeRecaptcha(action: string): Promise<string> {
  const enterprise = window.grecaptcha?.enterprise;
  if (!enterprise) {
    throw new Error("reCAPTCHA is still loading. Please try again.");
  }

  return new Promise((resolve, reject) => {
    enterprise.ready(() => {
      enterprise.execute(RECAPTCHA_SITE_KEY, { action }).then(resolve).catch(reject);
    });
  });
}
