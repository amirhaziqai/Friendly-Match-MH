# Rally Matchday

A reusable pickleball friendly-match app. Events are persistent, shareable, and have separate player and host views. Supabase stores events and results; row-level security allows public reads and restricts all event writes to signed-in hosts. Vite builds a static site that can be deployed to Cloudflare Pages or Vercel.

## Recommended free stack

- **Supabase Free** for Postgres, password-based authentication, and live change notifications. Current free plan includes a 500 MB database and 1 GB file storage; inactive free projects may pause after one week. See [Supabase pricing](https://supabase.com/pricing).
- **Cloudflare Pages** for free static hosting and HTTPS, including automatic builds from GitHub. Vercel Hobby is also free for personal/non-commercial projects. See [Vercel Hobby plan](https://vercel.com/docs/plans/hobby).

Logos are entered as image URLs. Google Drive file links are converted to thumbnail links; set the file access to “Anyone with the link” so player browsers can display it. Each event stores category/pair setup and fixture rows as JSON; that keeps this small matchday app easy to configure. Keep a copy/export of important event results because Supabase Free does not include automatic backups.

## Local setup

1. Create a Supabase project at [supabase.com](https://supabase.com/).
2. In Supabase **SQL Editor**, run all statements in `supabase/schema.sql`.
3. In **Authentication → Users**, add a user for each host and set a strong password. Disable public signups in **Authentication → Providers → Email** so only accounts you create can sign in.
4. Copy the project URL and anon/public key from **Project Settings → API** into a local `.env` file:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. Install dependencies and start the app:

   ```sh
   npm install
   npm run dev
   ```

The anon key is intended to be public. Never put a Supabase service-role key in this frontend. The database policies are the access control boundary.

## Deploy

1. Push this folder to a GitHub repository.
2. In Cloudflare, choose **Workers & Pages → Create → Pages → Connect to Git** and select the repository.
3. Set build command `npm run build`, output directory `dist`, and add `VITE_SUPABASE_URL` plus `VITE_SUPABASE_ANON_KEY` as build environment variables.
4. Deploy. For Vercel, import the same repository, use Vite defaults, and add the same environment variables.
5. Set the deployed site URL in Supabase **Authentication → URL Configuration** as the Site URL (and add preview URLs under Redirect URLs if needed).

## Use it

- If this Supabase project already has the app installed, run the updated `supabase/schema.sql` in **SQL Editor** to add the saved theme and event date fields. Existing event dates are backfilled from their creation dates.
- Create a host login in Supabase Auth and sign in through **Host sign in**.
- Create an event and set its date; configure clubs, logo image URLs, categories, pairs and players in **Event setup**. Hosts can change the date later in Event setup.
- Enter court labels (one per line) and choose **Generate balanced schedule**. Round 1 receives those court labels. Later rounds are scheduled with no court set; the host assigns an available court while entering each result. The scheduler avoids scheduling a pair twice in one round and gives precedence to pairs with longer rest and fewer previous games.
- Use **Export Excel** in Match Schedule to download a formatted `.xlsx` with round, court, category, players, and score columns for printing or manual scoring.
- Only the host sees **Export Excel** in Match Schedule. Players can download result images and PDFs from **Overall score**. Choose a PNG style: overall wins with logos, overall wins with player rankings, or player rankings only. The result names the winning club. **Save as PDF** opens the print dialog.
- Share the page URL with players. They can view the schedule, live total wins and club MVP leaderboard without signing in.
- The host uses **Enter scores** to select a court and enter both game scores. Save each row to publish the result live; saved checks turn dark. The host can reset one match or all scores. **Overall score** lists players under both club logos, and **Club MVPs** shows every pair with wins, losses, points scored, and points against. MVP ranking uses pair wins, then point differential within that club.

## Notes

- A match counts as a win for the pair with the higher entered score; ties do not add a win. Point differential is the sum of points for minus points against across that pair's recorded matches.
- The host view is protected by Supabase Auth and row-level security. Only the account that created an event can change or delete it. Hosts can choose the original light scheme or the dark MOBHAZELL-style scheme in Event setup.
- Free tier quotas and terms can change. Review the linked providers' current terms before deploying for commercial use.

A new event created by the signed-in host starts from the most recently used clubs, logo URLs, categories, pairs, and player names, so you can reuse a fixture template and adjust it for the next matchday. The SQL setup also enables Supabase Realtime for event rows, so saved scores appear on player pages without a refresh.




