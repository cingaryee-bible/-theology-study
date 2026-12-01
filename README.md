# 神學研究網站

獨立的靜態網站。從 index.html 進入每日經課深度研究；explore.html 提供神學觀點比較與歷史時空探索。

發佈：[公開網站](https://cingaryee-bible.github.io/-theology-study/) 由 GitHub Pages 從 `main` 分支根目錄發佈。瀏覽器從同一網址載入 `daily.json`。

每日更新：保留 daily.json 的欄位結構，以當天香港日期的完整稿件更新此檔。發佈完成後，查閱公開網站回傳的 daily.json，確認日期與標題。每日更新排程使用香港時間 08:00。

以弗所劇場照片的署名及 CC BY-SA 3.0 授權連結載於 explore.html。

## 每日內容與版面

逐段研讀維持約每段160–170字，以陪伴讀者領會經文的靈性引導口吻表達；內容仍是釋經，帶出經文的情感與神人關係，不另加個人反思問題、應用或禱告，避免與其他部分重複。

以 iPhone 單欄閱讀為先，iPad 按闊度並排圖文。保留每節收合、經文展開、頁內目錄與兩首歌曲的內嵌播放器。思考問題置於經文之後。

歷史文化保留 `paragraphs` 的研讀文字，並可加入 `cards` 陣列。每張卡的 `paragraphIndex` 對應一段原文，全文可在「經文連繫」展開。卡片欄位：`title`, `era`, `place`, `kind`, `image`, `alt`, `width`, `height`, `caption`, `credit`, `sourceUrl`, `license`, `licenseUrl`, `observe`, `caveat`, `researchUrl`, `paragraphIndex`。未提供 cards 的日子仍正常顯示文字，不沿用上一日的圖像。

圖片優先使用可合法重用的真實文物、古蹟或館藏影像，按當日內容選圖。標明年代、來源、授權及其與經文的關係；跨時代或跨地域的比較材料須說明。沒有適合真圖時可用生成重構圖，但必須標示「AI重構示意」，不得當作考古實證。圖片保留完整主體，可點擊放大。

### 12月1日圖像來源

- 拉吉書信第四號：Wellcome Collection，CC BY 4.0；https://commons.wikimedia.org/wiki/File:Lachish,Tell_ed_Duweir,_Letter_4_Wellcome_L0005980.jpg
- 拉吉居民被擄浮雕：Osama Shukir Muhammed Amin FRCP(Glasg)，CC BY-SA 4.0；https://commons.wikimedia.org/wiki/File:Detail_of_a_gypsum_wall_relief_depicting_the_deportation_of_the_inhabitants_of_the_city_of_Lachish_by_the_Assyrian_army._Reign_of_Sennacherib,_700-692_BCE,_from_Nineveh,_Iraq,_currently_housed_in_the_British_Museum.jpg
- 門納墓踹穀壁畫：The Yorck Project / Wikimedia Commons，公有領域影像；https://commons.wikimedia.org/wiki/File:Maler_der_Grabkammer_des_Menna_012.jpg
- 提多凱旋門浮雕：Laurel Lodged，公有領域；https://commons.wikimedia.org/wiki/File:Carrying_off_the_Menorah_from_the_Temple_in_Jerusalem_depicted_on_a_frieze_on_the_Arch_of_Titus_in_the_Forum_Romanum.JPG

以上影像僅等比例縮小及重新壓縮，未裁切或增改內容；授權連結亦列於頁面圖說。
