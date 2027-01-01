package fr.nfaction;

import cpw.mods.fml.client.FMLClientHandler;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiButton;
import net.minecraft.client.gui.GuiOptions;
import net.minecraft.client.gui.GuiScreen;
import net.minecraft.client.multiplayer.GuiConnecting;
import net.minecraft.client.multiplayer.ServerData;
import net.minecraft.util.ResourceLocation;
import org.lwjgl.opengl.GL11;

public class MenuNFaction extends GuiScreen {
    private static final ResourceLocation FOND = new ResourceLocation("nfaction", "textures/fond.png");

    @Override
    @SuppressWarnings("unchecked")
    public void initGui() {
        int x = width / 2 - 100, y = height / 2 - 20;
        buttonList.clear();
        buttonList.add(new Bouton(0, x, y, "Rejoindre le serveur", true));
        buttonList.add(new Bouton(1, x, y + 30, "Options", false));
        buttonList.add(new Bouton(2, x, y + 60, "Quitter", false));
    }

    @Override
    protected void actionPerformed(GuiButton button) {
        if (button.id == 0) {
            FMLClientHandler.instance().setupServerList();
            String ip = System.getProperty("nfaction.ip", "localhost");
            mc.displayGuiScreen(new GuiConnecting(this, mc, new ServerData("nFaction", ip)));
        } else if (button.id == 1) {
            mc.displayGuiScreen(new GuiOptions(this, mc.gameSettings));
        } else {
            mc.shutdown();
        }
    }

    @Override
    public void drawScreen(int mouseX, int mouseY, float ticks) {
        mc.getTextureManager().bindTexture(FOND);
        GL11.glColor4f(1F, 1F, 1F, 1F);
        func_146110_a(0, 0, 0F, 0F, width, height, width, height);
        GL11.glPushMatrix();
        GL11.glTranslatef(width / 2F, height / 2F - 70, 0F);
        GL11.glScalef(4F, 4F, 1F);
        drawCenteredString(fontRendererObj, "\u00a7cn\u00a7fFaction", 0, 0, 0xFFFFFF);
        GL11.glPopMatrix();
        super.drawScreen(mouseX, mouseY, ticks);
    }

    static class Bouton extends GuiButton {
        private final boolean principal;

        Bouton(int id, int x, int y, String texte, boolean principal) {
            super(id, x, y, 200, 24, texte);
            this.principal = principal;
        }

        @Override
        public void drawButton(Minecraft mc, int mouseX, int mouseY) {
            boolean survol = mouseX >= xPosition && mouseY >= yPosition
                    && mouseX < xPosition + width && mouseY < yPosition + height;
            int fond = principal ? (survol ? 0xFFFF7B6C : 0xFFFF5A47) : (survol ? 0xFF3A3234 : 0xEE1D191A);
            drawRect(xPosition, yPosition, xPosition + width, yPosition + height, fond);
            drawCenteredString(mc.fontRenderer, displayString, xPosition + width / 2, yPosition + (height - 8) / 2, 0xFFFFFF);
        }
    }
}
