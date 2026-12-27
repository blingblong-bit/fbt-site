<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Photo-bearing site components accept optional image focal-position classes so crop-sensitive subjects remain visible without changing section layouts.
- Public inquiry handlers validate and save to private `leads` before emailing; visitors have no database read access, and notification failures must not lose saved inquiries.
- After saving and emailing, form handlers copy the latest 50 leads to the admin-only FBT Leads page in the FIT CRM (`src/lib/crm-sync.ts`, secret FBT_LEADS_SECRET, same value in both projects). It never throws, and the CRM skips leads it already has. Why: a CRM outage must not affect visitors, and missed leads catch up on the next inquiry.
