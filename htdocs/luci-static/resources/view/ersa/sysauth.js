'use strict';
'require view';

return view.extend({
    render() {
        const form = document.querySelector('.ersa-auth-card form');
        const button = document.querySelector('.ersa-auth-card button');
        if (form && button) {
            button.addEventListener('click', () => form.submit());
            form.addEventListener('keydown', ev => {
                if (ev.key === 'Enter') { ev.preventDefault(); form.submit(); }
            });
        }
        document.querySelector('.ersa-auth-card input[type="password"]')?.focus();
        return '';
    },
    addFooter() {}
});
