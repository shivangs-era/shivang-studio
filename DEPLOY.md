# Shivang Studio

This repository contains the visitor build. The home, Playground, About and Interview pages live in public/. Edit through the owner's private project and sync the new visitor build here. Only accounts with repository write access can change main. Keep the original interview collection and authoring data outside this repo.

Amplify Gen 3 reads amplify.jsonc, applies the guestbook migration and runs configure.mjs. The script copies the pages and injects the environment's backend endpoint and publishable key into About. Never use a secret key here. Test preview before production.

Guestbook posts appear immediately. The latest 60 are shown. Only publish information intended for everyone. The server allows one submission per five-second time slot across the site and filters common links and contact details. Reports are private. As database owner review public.guestbook_reports joined on note_id = guestbook.id and set hidden to true in public.guestbook to hide a post. Reports do not automatically remove posts. The unconfigured build keeps a separate local-only notebook.

The interview generator samples text from local sources or public GitHub repositories. It uses ranked snippets and templates. Results and code excerpts can persist in this browser until cleared under study data. Never import credentials. The graph represents sampled structure and detected imports.
