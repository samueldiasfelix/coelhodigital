/**
 * Interface estrita para o Page View Virtual (GA4)
 */
export interface VirtualPageView {
  page_path: string;
  page_title: string;
}

export function useDataLayer() {
  /**
   * Envia um evento genérico ou estrito para a Data Layer
   * @param eventName Nome do evento que será disparado
   * @param payload Dados adicionais do evento (restrito a objetos puros)
   */
  const pushToDataLayer = <T extends object>(
    eventName: string,
    payload?: T
  ): void => {
    if (typeof window === 'undefined') return;

    window.dataLayer = window.dataLayer || [];

    window.dataLayer.push({
      event: eventName,
      ...payload
    });
  };

  /**
   * Atalho tipado para tracking de rotas (Single Page Application)
   */
  const trackPageView = (page: VirtualPageView): void => {
    pushToDataLayer('virtual_page_view', page);
  };

  return {
    pushToDataLayer,
    trackPageView
  };
}
