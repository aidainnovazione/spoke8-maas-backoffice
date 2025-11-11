## Sidebar UI

Implementazione di una sidebar responsive e dinamica,+ e' stata divisa in 3 componenti:

- ui-sidbar-header
- ui-sidebar-item
- ui-sidebar-footer

## UI Sidebar header

Nel componente sidebar header della sidebar si trova il logo.

## UI Sidebar item

Nel componente sidebar item viene gestito in modo dinamico la sezione che arrivera' al componente da un' array di oggetti input, con la gestione anche del routerLink contenuto all'interno dell' oggetto. Dall' input si ottiene anche un icona gestita a livello di grafica.

## UI Sidebar footer

Nel componente sidebar footer si trova il tasto delle impostazioni con la sua icon, e si importa il componente ui-profile per la gestione dei dati dell'utente con un menu che si apre al clic sul nome utente o sull'icona dei tre punti per effettuare il login.

## UI Sidebar Component Module

Nel module importiamo ed esportiamo tutti i componenti della sidebar.
