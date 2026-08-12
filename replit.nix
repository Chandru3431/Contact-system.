{ pkgs }: {
	deps = [
		pkgs.php82
		pkgs.php82Extensions.pdo
		pkgs.php82Extensions.pdo_mysql
		pkgs.php82Extensions.pdo_sqlite
		pkgs.php82Packages.composer
		pkgs.sqlite
	];
}
