<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import Menu from '#lib/components/Menu.svelte';
	import { formatDay } from '#lib/launches.ts';

	let {
		person: p
	}: {
		person: {
			id: string;
			name: string;
			email: string;
			verified: boolean;
			superadmin: boolean;
			blocked: boolean;
			joined: string;
		};
	} = $props();
	const who = $derived(p.name || p.email);
	const act = $derived({ fields: { user: p.id } });
</script>

<li class="relative flex items-center gap-4 py-3 pr-3 pl-5 hover:bg-surface-2" data-row>
	<Avatar id={p.id} name={who} />
	<span class="min-w-0 flex-1">
		<a
			href="/admin/people/{p.id}"
			class="block truncate font-semibold after:absolute after:inset-0"
		>
			{p.name || 'No name yet'}{p.superadmin ? ' (superadmin)' : ''}
		</a>
		<span class="block truncate text-sm text-muted">{p.email}</span>
	</span>
	<span class="shrink-0 text-right text-sm">
		<span class="block" class:text-crimson={p.blocked}>
			{p.blocked ? 'Blocked' : p.verified ? 'Member' : 'Never signed in'}
		</span>
		<span class="block text-muted">joined {formatDay(p.joined)}</span>
	</span>
	<Menu
		label="Manage {who}"
		items={[
			{ label: 'Open in a new tab', icon: 'out', href: `/admin/people/${p.id}`, newTab: true },
			{ label: 'Copy email', icon: 'mail', copy: p.email },
			!p.superadmin &&
				!p.blocked && {
					label: 'Sign out everywhere',
					icon: 'exit',
					action: '?/signout',
					...act
				},
			!p.superadmin && p.blocked && { label: 'Unblock', icon: 'undo', action: '?/unblock', ...act },
			!p.superadmin &&
				!p.blocked && {
					label: 'Block',
					icon: 'block',
					danger: true,
					action: '?/block',
					...act,
					confirm: `Block ${who}? They are signed out and cannot sign in. What they posted stays.`
				},
			!p.superadmin && {
				label: 'Delete account…',
				icon: 'trash',
				danger: true,
				href: `/admin/people/${p.id}#delete`
			}
		]}
	/>
</li>
